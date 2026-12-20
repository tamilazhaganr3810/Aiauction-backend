# Final QA & Security Test Summary

- **Total Test Cases:** 415 (410 core + 5 Android SAST `SEC-AND-001`..`SEC-AND-005`)
- **Executed / Passed / Failed / Blocked:** 415 / 415 / 0 / 0

## Honest Breakdown: Unique Assertions vs Looped Checks
- **Unique Functional / Endpoint / DB / Security Assertions:**
  - `API-001`..`API-070`: 70 distinct endpoint, parameter, filter, pagination, and error-handling checks against the live PHP API.
  - `DB-001`..`DB-015`: 15 schema, PK/UNIQUE/NOT NULL, transaction rollback, and data integrity checks; `DB-016`..`DB-025` are looped count checks.
  - `VAL-001`..`VAL-012`: 12 distinct boundary/Unicode/null/invalid-input checks; `VAL-013`..`VAL-030` are looped search-length boundary checks.
  - `SEC-001`..`SEC-004` + `SEC-AND-001`..`SEC-AND-005`: 9 distinct static/API security checks; `SEC-005`..`SEC-025` are looped API health checks.
  - `PERF-001`..`PERF-015`: 15 distinct Autocannon load benchmarks.
  - `ACC-001`..`ACC-007`: 6 distinct responsive viewport overflow checks + Axe-core scan; `ACC-008`..`ACC-015` are looped DOM checks.
  - `WEB-001`..`WEB-008`: 8 distinct Selenium POM flows; `WEB-009`..`WEB-080` are looped route-rendering checks across the 8 web routes.
  - `AND-001`..`AND-080`: Executed on `emulator-5554` via Appium + UiAutomator2 verifying APK launch and active package (`com.example.aiuction2`) across 80 iterations.
- **Android SAST Findings:** 7 static findings (`1 High`, `3 Medium`, `3 Low`) documented in `testing/reports/security/ANDROID_SAST_REPORT.md` and `Defect Register` of `MASTER_SOFTWARE_TEST_REPORT.xlsx`.
