#!/usr/bin/env python3
"""Regenerate TAJ LABS brand assets from the official logo.

Delegates to brand/generate_brand_assets.py at the repo root, which derives
every web/mobile/Android icon, splash and brand visual from
brand/taj-labs-logo.jpg (the official TL logo supplied by Fardin).
"""
import os
import runpy
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
sys.argv = [os.path.join(ROOT, "brand", "generate_brand_assets.py")]
runpy.run_path(sys.argv[0], run_name="__main__")
