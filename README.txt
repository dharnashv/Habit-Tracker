VirtualWorks App Development internship
Task 3: Habit Tracker with Local Storage
============================================================

Test cases for streaks, a SQLite schema, a key-value storage example and a habit colour set.

WHAT IS INSIDE
--------------
- habit_colors.json
    8 habit colours that are easy to tell apart, with white text checked for contrast on the
    darker ones.
- storage/key_value_example.json
    The same data as JSON for SharedPreferences or AsyncStorage (one key, stored as a
    string).
- storage/schema.sql
    A SQLite schema (habits + completions) for sqflite, Room or expo-sqlite.
- streak_test_cases.md
    12 test scenarios with dates and the expected streak, including missed days, today not
    yet done and month ends.

HOW TO USE THESE FILES
----------------------
1. Choose SQLite (schema.sql) or key-value storage (key_value_example.json) and say which in
   your README.
2. Store a completion per habit per date (YYYY-MM-DD in the phone's local time), not just a
   running counter.
3. Write your streak function, then check it against every case in streak_test_cases.md.
4. Add the confirmation dialog before deleting and the validation for empty and duplicate
   names.

These files were made by VirtualWorks for internship practice. You may use them in this
task and show your finished work in your portfolio.
