BRIEFREADY - ROUND 2 FRONTEND MVP
Team: AXON

PROJECT STRUCTURE
BriefReady_Round2/
|-- index.html
|-- workspace.html
|-- results.html
|-- css/
|   `-- style.css
|-- js/
|   `-- app.js
`-- README.txt

HOW TO RUN
1. Extract the ZIP file.
2. Open the BriefReady_Round2 folder in Visual Studio Code.
3. Open index.html.
4. Recommended: install the "Live Server" extension in VS Code.
5. Right-click index.html and choose "Open with Live Server".
6. Click "Start building your brief".
7. Paste a request or choose one of the sample requests.
8. Click "Analyse request" to view the results.

HOW IT WORKS
- The interface is built with HTML and CSS.
- JavaScript performs keyword/rule-based extraction and classification.
- The original request is kept in browser sessionStorage to pass it from workspace.html to results.html.
- The results page lets users change requirement statuses, edit questions and edit the generated brief.
- Copy buttons use the browser clipboard API.
- Print / Save as PDF uses the browser print dialog.

CURRENT LIMITATIONS
- This is a frontend-only MVP. There is no backend, database, login or permanent project storage.
- The analysis is rule-based, not an AI/LLM model. It can miss context and should be reviewed by a person.
- Session data is temporary and may disappear when the browser session ends.
- Client review, approval, version history and scope-change comparison are not included in this Round 2 MVP.
