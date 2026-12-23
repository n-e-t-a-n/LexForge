# LexForge: The Bar Readiness Engine

**LexForge** is a lightweight, data-driven study environment designed for law students mastering complex legal scenarios. Unlike traditional Q&A tools, LexForge challenges users with high-difficulty "Bar-style" questions stripped of subject-matter spoilers, demanding pure issue-spotting and rigorous analysis.

## 🚀 Overview
Built on the **ALA Framework** (Answer, Legal Basis, Application), this tool bridges the gap between rote memorization and professional legal reasoning. It provides a clean, minimalist interface for testing your knowledge of the law through realistic, fact-rich scenarios.

## ✨ Key Features
- **Anti-Spoiler Design:** No category names or title numbers. Test your ability to spot the issue from the facts alone.
- **ALA Answer Structure:** 
    - **A**nswer: Direct conclusion.
    - **L**egal Basis: Specific statutory or case law citations.
    - **A**pplication: Detailed mapping of legal elements to factual "clues."
- **AI-Content Pipeline:** Includes a specialized instruction manual for generating high-fidelity study data using LLMs.
- **A library by subject:** Every set is filed under its course, with a filter for Bar Q&A, Recitation, Multiple Choice, True or False and Drill sets. Multiple Choice sets score themselves and let you retry the ones you missed. Your misses are remembered on your own device, and each subject has a mixed quiz that asks them first.
- **Case Comics:** The same subjects hold comic versions of the assigned cases, at [`/comics/`](https://lex-forge.vercel.app/comics/).

## 🛠️ Usage
1. Open [lex-forge.vercel.app](https://lex-forge.vercel.app).
2. Pick a subject, then a set. Or search every set by name.
3. Tackle the scenarios, reveal the ALA answers, and master the law. Flashcard Mode and Answering Mode are a button away.

The site only reads its library. Sets and comics are added by the site's owner.

## 🗄️ Database
The library lives in a Supabase database. To build one from nothing, run these three files in the Supabase SQL editor, in this order: `supabase_setup.sql`, `comics_setup.sql`, `subjects_setup.sql`. Set your own admin passphrase in the first file before you run it.

## 🤖 Generating New Data
LexForge is designed to be content-agnostic. Use the provided `LLM_Generation_Instructions.md` as a prompt for any LLM (like Gemini, GPT-4, or Claude) to generate new question sets from your own lecture notes or textbooks.

---
*Keep grinding. The Bar is waiting!*
