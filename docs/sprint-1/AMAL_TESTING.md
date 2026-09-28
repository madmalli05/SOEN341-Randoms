| Test | Result | Basis |
|---|---|---|
| Profile save | **PASS** | Amal's manual test at SHA `6db0f6a6c3dff1630b44e17c4d3431d869bc1762` |
| Required-field validation | **PASS** | Amal's manual test at the same SHA |
| PDF upload | **PASS** | Amal's manual test at the same SHA |
| DOCX upload | **PASS** | Amal's manual test at the same SHA |
| Resume deletion | **PASS** | Amal's manual test at the same SHA |
| Unsupported file | **PASS** | HTTP API rejected a synthetic `.txt` with 400 at SHA `0f5f813a0f2d4447deedaf1c511ef5c595a01a9d`; browser feedback not executed |
| >5 MB file | **PASS** | HTTP API rejected 5,242,881 bytes with 413 at the current-main SHA; browser feedback not executed |
| Reload | **PASS** | Fresh API GETs retained profile and resume metadata in the same process; browser reload not executed |
| Restart | **PASS** | After an actual API process restart, default profile and empty resume list returned; browser display not executed |
| Registration/login/logout | **Not executed** | Functionality unavailable in the tested snapshot |
