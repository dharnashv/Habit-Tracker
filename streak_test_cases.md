# Streak test cases

Rule used here: the streak is the number of consecutive days, ending today, on which the habit was done.
If today is not done YET, the streak still counts up to yesterday (the day is not over). A day that is fully missed
resets the streak to 0 from the next day on. "Done" means the daily target was reached.

| # | Today | Days done (target reached) | Expected streak | Why |
|---|---|---|---|---|
| 1 | 7 Dec | (none) | 0 | Never done |
| 2 | 7 Dec | 7 Dec | 1 | Just started today |
| 3 | 7 Dec | 5, 6, 7 Dec | 3 | Three days in a row |
| 4 | 7 Dec | 5, 6 Dec | 2 | Today not done yet: count up to yesterday |
| 5 | 7 Dec | 4, 5 Dec | 0 | 6 Dec was missed |
| 6 | 7 Dec | 1-3 Dec, 5-7 Dec | 3 | The gap on 4 Dec resets the streak |
| 7 | 1 Dec | 29, 30 Nov, 1 Dec | 3 | Works across a month end |
| 8 | 1 Jan | 30, 31 Dec, 1 Jan | 3 | Works across a year end |
| 9 | 1 Mar 2028 | 28, 29 Feb, 1 Mar 2028 | 3 | Leap year (29 Feb exists in 2028) |
| 10 | 7 Dec | 7 Dec with 3 of 8 glasses | 0 (or the streak up to yesterday) | Target not reached is not "done" |
| 11 | 7 Dec | 6 Dec at 23:59, 7 Dec at 00:01 | 2 | Dates use the phone's local time |
| 12 | 7 Dec | 6, 7 Dec, then the user deletes 6 Dec | 1 | Streak is recalculated, not stored |

Tip: write the streak as a function of (list of done dates, today) so you can test it without waiting for real days.
