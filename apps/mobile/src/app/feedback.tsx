import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Screen } from '../components/Screen';
import { Chip, GlassCard, PrimaryButton } from '../components/ui';
import { useStore } from '../store/AppStore';
import { radius, spacing, type Palette, type TypeScale } from '../theme/tokens';
import { useTheme } from '../theme/ThemeContext';
import type { FeedbackCategory } from '../types';

const categories: FeedbackCategory[] = ['General Feedback', 'Bug Report', 'Feature Request', 'Other'];
const emailOk = (e: string) => !e || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

export default function Feedback() {
  const { colors, type } = useTheme();
  const styles = makeStyles(colors, type);
  const { sendFeedback, sendSuggestion, configured } = useStore();
  const [mode, setMode] = useState<'feedback' | 'suggestion'>('feedback');
  const [category, setCategory] = useState<FeedbackCategory>('General Feedback');
  const [name, setName] = useState(''); const [email, setEmail] = useState('');
  const [title, setTitle] = useState(''); const [message, setMessage] = useState('');
  const [error, setError] = useState(''); const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError(''); setSuccess('');
    if (mode === 'suggestion' && !title.trim()) return setError('Please give your suggestion a title.');
    if (message.trim().length < 10) return setError('Please write a little more (at least 10 characters).');
    if (!emailOk(email.trim())) return setError('That email address does not look valid.');
    setBusy(true);
    try {
      if (mode === 'feedback')
        await sendFeedback({ name: name.trim(), email: email.trim(), category, message: message.trim() });
      else
        await sendSuggestion({ title: title.trim(), description: message.trim(), name: name.trim(), email: email.trim() });
      setSuccess('Thank you — your submission was sent.');
      setTitle(''); setMessage('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Submission failed. Please try again.');
    } finally { setBusy(false); }
  };

  return (
    <Screen title="Feedback & Suggestions" subtitle="Help shape Taj Labs." back tabPad={false}>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: spacing.md }}>
        <Chip label="Feedback" active={mode === 'feedback'} onPress={() => setMode('feedback')} />
        <Chip label="Suggest a project" active={mode === 'suggestion'} onPress={() => setMode('suggestion')} />
      </View>
      {!configured ? (
        <GlassCard style={{ padding: spacing.md, marginBottom: spacing.md }}>
          <Text style={type.secondary}>
            The backend is not connected yet, so submissions cannot be sent from this build.
            The form is ready and will work once Appwrite is configured.
          </Text>
        </GlassCard>
      ) : null}
      <GlassCard style={{ padding: spacing.md, gap: spacing.md }}>
        {mode === 'feedback' ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {categories.map((c) => (
              <Chip key={c} label={c} active={category === c} onPress={() => setCategory(c)} />
            ))}
          </View>
        ) : (
          <TextInput value={title} onChangeText={setTitle} placeholder="Suggestion title *"
            placeholderTextColor={colors.textSecondary} style={styles.input} />
        )}
        <TextInput value={name} onChangeText={setName} placeholder="Your name (optional)"
          placeholderTextColor={colors.textSecondary} style={styles.input} />
        <TextInput value={email} onChangeText={setEmail} placeholder="Email (optional)"
          placeholderTextColor={colors.textSecondary} style={styles.input}
          keyboardType="email-address" autoCapitalize="none" />
        <TextInput value={message} onChangeText={setMessage} multiline
          placeholder={mode === 'feedback' ? 'Your feedback *' : 'Describe your suggestion *'}
          placeholderTextColor={colors.textSecondary} style={[styles.input, styles.multiline]} />
        {error ? <Text style={{ color: colors.danger, fontWeight: '600' }}>{error}</Text> : null}
        {success ? <Text style={{ color: colors.success, fontWeight: '700' }}>{success}</Text> : null}
        <PrimaryButton label={mode === 'feedback' ? 'Send Feedback' : 'Send Suggestion'}
          onPress={submit} loading={busy} />
      </GlassCard>
    </Screen>
  );
}
const makeStyles = (colors: Palette, type: TypeScale) => StyleSheet.create({
  input: {
    minHeight: 50, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.surface, paddingHorizontal: 14, paddingVertical: 12,
    color: colors.text, fontSize: 15,
  },
  multiline: { minHeight: 130, textAlignVertical: 'top' },
});
