Build CIN and LLPIN Checker
---
User
Help me build a production-quality CIN and LLPIN checker for the FileSure AI Builder Internship. Research official formats, implement accurate batch validation, design a responsive professional interface, test edge cases, and deploy it with a public GitHub repository. Explain each technical decision so I can confidently demonstrate and modify the project during my interview.
---
ChatGPT
I’ll build this as an interview-ready project: verify the official identifier rules first, implement the validator and a polished batch-checking interface, then test it, document the architecture, and set up deployment and GitHub where access permits.
---
ChatGPT
I found FileSure’s exact brief. They require the six decoded fields, precise error reasons, a public live page and repository, unedited AI chat exports, and your own screen-and-camera demo. I’ll prioritize those requirements rather than adding unnecessary complexity.
---
ChatGPT
::browser-complete{title="Created public GitHub repository"}
---
ChatGPT
The official MCA metadata confirms the six-part CIN structure. I also found a government filing that uses the older `TZ` Tamil Nadu code and a government order using `LH` for Ladakh—important edge cases that a simplistic regex-only validator can miss.
---
ChatGPT
The core application is implemented. It distinguishes format validation from official registration checks, preserves original inputs and line numbers, handles duplicate entries, and shows exactly which CIN or LLPIN segment failed. I’m now testing malformed and historical codes and checking the actual interface.
---
ChatGPT
::browser-complete{title="Verified checker browser interactions"}
---
ChatGPT
All 95 automated tests now pass. One test caught a real bug: `A1A-1234` initially received a generic format message instead of the specific LLPIN series error. I fixed the classification and kept that test as a regression case. The desktop browser checks also passed for sample data, empty input, filtering, search, pagination, and stale results protection.
---
ChatGPT
::browser-complete{title="Verified live site and repository"}
---
ChatGPT
Your FileSure CIN & LLPIN checker is live!
Ridhanyaa, I built RegistryLens, a professional batch identifier validation tool tailored to FileSure's AI Builder Internship assignment.
Live application: CIN & LLPIN Checker
Public GitHub repository: ridhanyaadevie18/cin-llpin-checker
Technical documentation: Engineering decisions and interview preparation
<box border radius="lg" padding={3} gap={2}>
  <row align="center"><icon name="check-circle-filled" color="success" size="lg"/><text weight="medium">Deployment successful</text><spacer/><badge color="success">Live</badge></row>
  <divider/>
  <row align="center"><icon name="github" size="lg"/><text weight="medium">Source code and documentation uploaded</text><spacer/><badge color="success">Public</badge></row>
  <divider/>
  <row align="center"><icon name="check-circle" color="success" size="lg"/><text weight="medium">Automated tests</text><spacer/><badge color="success">95/95 passed</badge></row>
</box>
1. Official format research
The CIN structure was verified using Ministry of Corporate Affairs metadata and government reference documents. <Cite refs={["turn485241327search46","turn477803763view0"]}/>
<card gap={3}>
  <title size="lg">CIN - 21 characters</title>
  <row align="center" gap={1} wrap="wrap">
    {#each \[{v:"L",c:"#DCEFE5",t:"Listing"},{v:"17110",c:"#DFE9FA",t:"Industry"},{v:"MH",c:"#FCE9CD",t:"State"},{v:"1973",c:"#EDE3FA",t:"Year"},{v:"PLC",c:"#D5EBED",t:"Type"},{v:"019786",c:"#E9EDF0",t:"Registration"}] as item}
      <box flex={1} gap={1}>
        <box background={item.c} radius="sm" padding={2}><text color="#183642" weight="semibold" textAlign="center">{item.v}</text></box>
        <caption textAlign="center">{item.t}</caption>
      </box>
    {/each}
  </row>
  <divider/>
  | Segment | Decoded meaning |
  |---|---|
  | L | Listed company |
  | 17110 | Industry code |
  | MH | Maharashtra |
  | 1973 | Incorporation year |
  | PLC | Public limited company |
  | 019786 | Registration number |
</card>
An LLPIN follows the format `AAA-1234`, as illustrated in MCA's Form 3 guidance. It does not encode a state, incorporation year or listing status, so those fields correctly display N/A. <Cite ref="turn429834998search25"/>
2. Architecture and technical decisions
<box border radius="lg" padding={3} align="center" gap={2}>
  <box background="surface-secondary" radius="md" padding={3} width="100%"><text textAlign="center" weight="medium">User input / text file</text></box>
  <icon name="arrow-down" color="secondary"/>
  <box border radius="md" padding={3} width="100%"><text textAlign="center" weight="medium">Batch parser</text><caption textAlign="center">Normalization and line separation</caption></box>
  <icon name="arrow-down" color="secondary"/>
  <box background="#E2F1E9" radius="md" padding={3} width="100%"><text color="#166343" weight="medium" textAlign="center">Validation engine</text><caption textAlign="center">Format rules · Code mappings · Error detection</caption></box>
  <icon name="arrow-down" color="secondary"/>
  <box border radius="md" padding={3} width="100%"><text textAlign="center" weight="medium">Batch results</text><caption textAlign="center">Duplicates · Summary · Decoded fields</caption></box>
  <icon name="arrow-down" color="secondary"/>
  <box background="surface-secondary" radius="md" padding={3} width="100%"><text textAlign="center" weight="medium">Responsive interface and CSV export</text></box>
</box>
Decision	Reason
HTML, CSS and JavaScript	Lightweight, fast and easy to modify during the interview.
No backend or database	Format validation is deterministic and does not require server-side processing.
Segment-wise validation	Explains precisely which part is incorrect instead of returning just pass or fail.
Separate validation module	Allows logic to be tested independently of the interface.
HashMap-style duplicate tracking	Efficient processing while preserving every original entry.
Pagination	Prevents thousands of results from slowing down the interface.
Browser-local processing	Protects customer data and avoids API dependency.
3. Testing
All 95 automated tests passed, covering cases including:
Test input	Result
`L17110MH1973PLC019786`	Valid
`AAA-1234`	Valid LLPIN
`A1A-1234`	Invalid letter series
`AAA1234`	Missing hyphen
`U12345XX2035ABC123456`	Three validation errors
Lowercase CIN	Converted to uppercase
Empty input	Helpful error message
Duplicate identifiers	Flagged without removing them
5,000 entries	Accepted
5,001 entries	Batch limit error
I verified the deployed site's sample results and checked that all 11 application, test and documentation files match the public repository.
4. Prepare for your interview
Understand these four files particularly well:
`validator.js` - Actual validation logic and reference mappings.
`app.js` - Connects the validation engine to the interface.
`styles.css` - Layout, colours and responsive design.
`validator.test.js` - Automated testing.
To run the project locally in VS Code:

Open `http://localhost:4173`.
Important limitations: This checks identifier validity, not whether an entity actually exists in the MCA registry. The incorporation-year range and batch size are documented engineering decisions I made. The reference tables are not guaranteed to cover every historical MCA code. The desktop interface was tested in a browser; a dedicated physical-mobile test remains outstanding.
5. Before submitting to FileSure
I checked their actual assignment requirements and assessment criteria.
Assessment	Marks
AI steering	35
System architecture	20
Functionality	20
Presentation	15
Design	10
Submission checklist:
[x] Working public website
[x] Public GitHub repository
[x] Source code and documentation
[x] Automated testing
[ ] Unedited AI chat exports in the `ai-chats` folder
[ ] Public AI conversation share links
[ ] Your five-minute screen, camera and voice demonstration
The remaining video and original chat exports are mandatory. I created the `ai-chats` folder, but have not fabricated conversation transcripts or submitted your application.
Deadline: 31 December 2026, 11:59 PM IST.
FileSure submission page
My recommendation is to practise modifying the application yourself before recording the demo. FileSure gives the highest weight to how you steer AI and understand its output, not simply how attractive your website looks.
---
User
now what to do
---
ChatGPT
Bro, the coding part, GitHub repository and deployment are completed. Now only the submission requirements are pending.
Do these in order:
Test the website: Open RegistryLens and click Try sample.
Save this AI conversation: Generate a share link and export the complete chat as a Markdown file.
Upload the chat export to the `ai-chats` folder in your GitHub repository.
Record a 5-minute video showing your face, screen, project functionality and technical understanding.
Submit all four links on the FileSure submission page.
Don't record the video immediately. First, I'll teach you the entire project in simple terms, including how to modify the code and answer interview questions.
Let's start with understanding the project.
---
User
save this ai convo?but i have asked like these q is it ok
---
ChatGPT
Yes bro, it's okay! Even asking basic questions like “now what to do?” is completely normal.
However, FileSure evaluates AI steering for 35 out of 100 marks. Currently, this conversation mainly shows that you requested the project and I implemented it.
Before exporting this chat, I recommend that you genuinely:
Understand the validation logic.
Test some tricky inputs yourself.
Identify improvements and ask me to implement them.
Question my technical decisions.
Practise modifying the code.
This will demonstrate your actual problem-solving skills and how effectively you collaborate with AI.
Don't delete or edit earlier messages. They specifically require unedited AI conversations.
We still have time before the deadline. Let's improve your understanding and review the project together before submitting.
---
User
okie now explain abt the project very detailed easy to understand,abt the problem and solution why it is used and interview question what will they ask in nxt round and demo video how it supposed to be,i am very eager to be selected
---
ChatGPT
Ridhanyaa, I really want you to understand this project instead of just submitting it. The good thing about this internship is that FileSure explicitly encourages the use of AI. They are looking for someone who can understand a problem, guide AI, verify its work and make improvements independently.
Let's prepare you from the absolute basics to the interview level.
Part 1 - Understanding the problem
What does FileSure do?
FileSure is a business intelligence platform that provides information about Indian companies and Limited Liability Partnerships, including company records, directors, financial information and MCA documents.
Their potential customers include:
Chartered accountants
Lawyers
Business owners
Compliance professionals
Investors
Imagine a chartered accountant receives a spreadsheet containing 1,000 company identification numbers. Some are correct, some have typing mistakes, and others belong to LLPs instead of companies.
Manually checking each number would be time-consuming.
Our project solves this problem by validating and decoding multiple identifiers at once.
What is MCA?
MCA stands for Ministry of Corporate Affairs, a Government of India ministry responsible for administering corporate affairs.
Registered Indian companies receive a CIN, while registered LLPs receive an LLPIN.
What is CIN?
CIN stands for Corporate Identity Number.
Think of it as a company identification number. Unlike an ordinary random number, its different segments contain information about the company.
<card gap={3}>
  <title size="lg">Example: L17110MH1973PLC019786</title>
  <row gap={1} align="center">
    {#each \[{v:"L",t:"Listing",c:"#D8F0E2"},{v:"17110",t:"Industry",c:"#DFE9FC"},{v:"MH",t:"State",c:"#FCE7C8"},{v:"1973",t:"Year",c:"#EDE2F8"},{v:"PLC",t:"Type",c:"#D5EBED"},{v:"019786",t:"Registration",c:"#E8ECEF"}] as s}
      <box flex={1} gap={1}>
        <box background={s.c} radius="sm" padding={2}>
          <text color="#183642" textAlign="center" weight="bold">{s.v}</text>
        </box>
        <caption textAlign="center">{s.t}</caption>
      </box>
    {/each}
  </row>
  <divider/>
  | Characters | Meaning |
  |---|---|
  | L | Listed company |
  | 17110 | Industry classification code |
  | MH | Maharashtra |
  | 1973 | Year of incorporation |
  | PLC | Public limited company |
  | 019786 | Registration number |
</card>
A CIN contains exactly 21 characters.
Common company type codes
Code	Meaning
PTC	Private limited company
PLC	Public limited company
OPC	One Person Company
GOI	Central government company
SGC	State government company
NPL	Non-profit company
FTC	Private limited foreign company incorporated in India
FLC	Public limited foreign company incorporated in India
Remember that a public limited company is not necessarily listed on a stock exchange. Listing status is identified by the first character, not the company type.
What is LLPIN?
LLPIN stands for Limited Liability Partnership Identification Number.
<card gap={2}>
  <row align="center" justify="center" gap={3}>
    <box background="#DFE9FC" padding={4} radius="md"><title size="2xl" color="#254D83">AAA</title><text color="#254D83" textAlign="center" size="sm">Letter series</text></box>
    <title size="xl">-</title>
    <box background="#D8F0E2" padding={4} radius="md"><title size="2xl" color="#176645">1234</title><text color="#176645" textAlign="center" size="sm">Sequence</text></box>
  </row>
  <caption textAlign="center">8 characters, including the hyphen</caption>
</card>
Unlike CIN, an LLPIN does not contain information about incorporation year, state or listing status.
That's why our application displays N/A for those fields instead of inventing information.
---
Part 2 - What exactly have we built?
Project name: RegistryLens
Purpose: Batch validation and decoding of Indian corporate identifiers.
Open your live project
Imagine the customer enters:

The application processes every line and returns:
Identifier	Result	Entity
L17110MH1973PLC019786	<badge color="success">Valid</badge>	Company
AAA-1234	<badge color="success">Valid</badge>	LLP
U74999TN2024OPC123456	<badge color="success">Valid</badge>	Company
U12345XX2035ABC123456	<badge color="danger">Invalid</badge>	Company
For the last identifier, the application reports three separate problems:
`XX` - Unknown state code.
`2035` - Future incorporation year.
`ABC` - Unknown company type.
This is more useful than simply saying "Invalid CIN".
Additional functionality
Batch processing of up to 5,000 identifiers.
Automatic CIN and LLPIN classification.
Lowercase-to-uppercase normalization.
Precise error detection.
Duplicate identification.
Search and filtering.
CSV report download.
Text file import.
Pagination.
Responsive design for desktop and mobile screens.
Important: Valid means the identifier passes our structural and reference checks. It does not guarantee that the company exists or is currently active.
Part 3 - Technologies and system architecture
<box border radius="lg" padding={3} gap={3}>
  <row align="center">
    <AsyncImage query="HTML5 official orange logo" aspectRatio="1:1" maxWidth="46px" fit="contain"/>
    <box flex={1}><text weight="medium">HTML</text><caption>Structure of the webpage</caption></box>
  </row>
  <divider/>
  <row align="center">
    <AsyncImage query="CSS3 blue shield logo" aspectRatio="1:1" maxWidth="46px" fit="contain"/>
    <box flex={1}><text weight="medium">CSS</text><caption>Design, spacing and responsiveness</caption></box>
  </row>
  <divider/>
  <row align="center">
    <AsyncImage query="JavaScript yellow JS programming language logo" aspectRatio="1:1" maxWidth="46px" fit="contain"/>
    <box flex={1}><text weight="medium">JavaScript ES modules</text><caption>Validation, processing and user interactions</caption></box>
  </row>
  <divider/>
  <row align="center">
    <AsyncImage query="Node.js official green hexagon logo" aspectRatio="1:1" maxWidth="46px" fit="contain"/>
    <box flex={1}><text weight="medium">Node.js</text><caption>Local development server and automated testing</caption></box>
  </row>
  <divider/>
  <row align="center">
    <icon name="github" size="3xl"/>
    <box flex={1}><text weight="medium">GitHub</text><caption>Source code, documentation and version control</caption></box>
  </row>
</box>
How does the entire application work?
<box border radius="lg" padding={3} align="center" gap={2}>
  <box background="surface-secondary" padding={3} radius="md" width="100%"><text weight="medium" textAlign="center">User enters CINs and LLPINs</text></box>
  <icon name="arrow-down" color="secondary"/>
  <box border padding={3} radius="md" width="100%"><text weight="medium" textAlign="center">Input parser</text><caption textAlign="center">Separates lines, checks batch size, ignores empty lines</caption></box>
  <icon name="arrow-down" color="secondary"/>
  <box border padding={3} radius="md" width="100%"><text weight="medium" textAlign="center">Normalization</text><caption textAlign="center">Trims surrounding whitespace and converts lowercase</caption></box>
  <icon name="arrow-down" color="secondary"/>
  <box background="#DFE9FC" padding={3} radius="md" width="100%"><text color="#254D83" weight="medium" textAlign="center">Identify expected format</text></box>
  <grid columns={2} gap={2}>
    <grid-item><box border radius="md" padding={3}><text weight="medium" textAlign="center">CIN</text><caption textAlign="center">Six-segment validation</caption></box></grid-item>
    <grid-item><box border radius="md" padding={3}><text weight="medium" textAlign="center">LLPIN</text><caption textAlign="center">Letter and digit validation</caption></box></grid-item>
  </grid>
  <icon name="arrow-down" color="secondary"/>
  <box background="#D8F0E2" radius="md" padding={3} width="100%"><text color="#166343" weight="medium" textAlign="center">Build results and detect duplicates</text></box>
  <icon name="arrow-down" color="secondary"/>
  <box padding={3} border radius="md" width="100%"><text weight="medium" textAlign="center">Responsive results dashboard</text><caption textAlign="center">Search, filters, pagination and CSV export</caption></box>
</box>
Why didn't we use React, Spring Boot or MongoDB?
You already have full-stack projects involving these technologies, so you might wonder why we didn't use them here.
Good engineering is not about using the maximum number of technologies. It is about choosing the appropriate technology for the problem.
This project mainly performs string validation. It doesn't require:
User accounts.
A persistent database.
Server-side business logic.
External API calls.
Therefore, we perform validation inside the browser.
Advantages
Faster results because there is no validation API call.
Lower hosting cost.
Better privacy because identifiers are not sent to an external server.
Fewer dependencies and potential failure points.
Easier modification during a live interview.
If interviewers later ask you to implement live company verification, that would be a different requirement and could justify a backend with authorized registry data access.
---
Part 4 - Understanding your actual source code
Open the GitHub repository

1. `index.html`
Contains the webpage structure:
Text area for identifiers.
Validate and clear buttons.
Summary section.
Results table.
Search bar and filters.
2. `styles.css`
Controls how everything looks.
It uses media queries to adjust layouts according to screen width. On smaller screens, the results are designed to become cards rather than forcing users to read a large desktop table.
3. `validator.js` - Most important file
This is the brain of your project. It contains the validation rules, code mappings, normalization, duplicate detection and CSV serialization.
Concept A: Normalization

Suppose the input is `aaa-1234`.
After normalization, it becomes `AAA-1234`.
We remove unnecessary surrounding whitespace and normalize case, but we don't silently remove internal spaces or insert missing hyphens.
Why? Because that could hide genuine input mistakes.
Concept B: Regular expressions
A regular expression, or regex, is a pattern used for matching strings.
The CIN pattern is:

Regex	Meaning
`^`	Start of input
`\[LU]`	L or U
`\[0-9]{5}`	Exactly five digits
`\[A-Z]{2}`	Exactly two letters
`\[0-9]{4}`	Exactly four digits
`\[A-Z]{3}`	Exactly three letters
`\[0-9]{6}`	Exactly six digits
`$`	End of input
The actual CIN engine checks these segments individually so it can explain which field failed.
For LLPIN:

Here's a small exercise to understand the LLPIN pattern:
{@body const [llp,setLlp] = DIL.useState("AAA-1234")}
{@body const normalizedLlp = llp.trim().replace(/[a-z]/g,c=>c.toUpperCase())}
{@body const validLlp = /^[A-Z]{3}-[0-9]{4}$/.test(normalizedLlp)}
<card gap={3}>
<title>Practise regex validation</title>
  <input value={llp} onChange={setLlp} placeholder="Enter an LLPIN"/>
  <row align="center">
    <text>Normalized: \*\*{normalizedLlp || "Empty"}\*\*</text>
    <spacer/>
    <badge color={validLlp?"success":"danger"}>{validLlp?"Valid format":"Invalid format"}</badge>
  </row>
  <divider/>
  {#each \[{name:"Length is 8",ok:normalizedLlp.length===8},{name:"First three characters are letters",ok:/^\[A-Z]{3}/.test(normalizedLlp)},{name:"Fourth character is a hyphen",ok:normalizedLlp\[3]==="-"},{name:"Last four characters are digits",ok:/^\[0-9]{4}$/.test(normalizedLlp.slice(4))}] as item}
    <row align="center">
      <icon name={item.ok?"check-circle":"x-circle"} color={item.ok?"success":"danger"}/>
      <text>{item.name}</text>
    </row>
  {/each}
  <caption>Try AA-1234, AAA1234 or ABC-12X4.</caption>
</card>
Concept C: Extracting the data
JavaScript's `slice()` method extracts a portion of a string.

For `L17110MH1973PLC019786`, these operations extract the six segments.
The index starts from zero, and the ending index of `slice()` is excluded.
Concept D: State and company type mappings

If the state code is `TN`, then:

returns Tamil Nadu.
The actual code contains a much larger reference table, including historical codes.
Concept E: Duplicate detection
The application uses a JavaScript `Map`, which is similar to the `HashMap` you have studied in Java.
Instead of comparing every identifier with every other identifier, we store each normalized identifier and its first line number.
For example:

Line 3 is marked as a duplicate of Line 1.
We don't remove it because the user may need the complete original list in the exported report.
4. `app.js`
This connects the user interface to the validation engine.
When the user clicks Validate identifiers:
Reads the input value.
Calls `validateBatch()`.
Receives validated results and errors.
Updates the summary and results table.
Enables CSV export.
It uses JavaScript DOM manipulation to update the page without reloading it.
5. `validator.test.js`
Contains automated tests that check whether the validation engine behaves as expected.
For example:

This test ensures that the application does not accidentally convert `0001` into `1`.
All 95 automated tests passed, including tests for supported state and company-type mappings.
Part 5 - Expected interview questions and answers
According to the FileSure assignment, shortlisted candidates attend a 30-minute video interview where they may be asked to modify their own project live using AI tools.
These are likely questions based on the assignment and our implementation, not a confirmed list of interview questions.
Project-based questions
1. What problem does your project solve?
It helps business and compliance professionals validate multiple Indian company and LLP identifiers simultaneously, identify mistakes and extract structured information from CINs.
2. Why did you choose client-side validation?
The validation is rule-based and does not require a database or external service. Client-side processing reduces latency, hosting cost and unnecessary exposure of user data.
3. What is the difference between CIN and LLPIN?
CIN is a 21-character identifier for companies that encodes information such as state, listing status, incorporation year and company type. LLPIN is an eight-character identifier for LLPs, consisting of three letters, a hyphen and four digits.
4. How do you know whether an identifier is valid?
The application checks its length, character positions, format, supported reference codes and year plausibility.
5. Why not use just one regex?
A single regex can tell us whether the overall pattern matches. Segment-wise validation allows us to identify exactly why an identifier is incorrect.
6. Can you verify whether a company actually exists?
No. The current application performs format validation and decoding. Actual company existence or active status requires an authoritative registry lookup.
7. How did you handle invalid inputs?
The validator returns structured error messages for incorrect length, listing status, industry code, state, year, company type or registration number.
8. Why is the maximum limit 5,000 entries?
It is a deliberate application limit to control memory consumption and maintain browser responsiveness. It is not an MCA rule.
9. How would you support a million identifiers?
I would consider streaming input, Web Workers, result virtualization or server-side batch processing, depending on performance and business requirements.
10. How do you detect duplicates?
Using a JavaScript `Map` to store normalized identifiers and their first occurrence.
11. What is the time complexity?
The main validation pass is approximately O(n) for n identifiers of bounded length. More precisely, it is linear in the total input characters. The results and duplicate map also require memory proportional to the batch size.
12. Why do you use pagination?
Rendering thousands of rows simultaneously can slow down the browser. We render 25 rows per page.
13. How did you test the application?
Using Node.js's built-in test runner. We tested format rules, boundary values, historical registration codes, malformed inputs, duplicate identifiers, large batches and CSV safety.
14. What security considerations did you include?
Identifiers are processed locally, user-provided values are rendered using safe DOM text methods, and potentially dangerous spreadsheet formulas are escaped before CSV export.
15. What are your project's limitations?
No live MCA registry verification.
State and company-type mappings may not cover every historical code.
Industry code and registration number allocation are not verified.
Very large batches require additional processing architecture.
AI-related interview questions
These are especially important because AI steering accounts for 35 marks in the assignment.
16. How did you use AI?
Explain honestly that you used ChatGPT to research the formats, implement the application, create tests, deploy it and learn the architecture. Describe the additional checks and modifications you personally perform before submitting.
17. What mistake did you discover in the AI-generated code?
A real issue uncovered during our testing involved:
`A1A-1234`
Initially, it was classified as an unknown format. The implementation was corrected to recognize it as a malformed LLPIN and provide a specific letter-series error. A regression test was retained to prevent the issue from recurring.
Understand and reproduce this example yourself before discussing it.
18. How did you ensure AI-generated code was correct?
Explain that AI output must be verified using authoritative documentation, automated tests and manual browser testing rather than accepted blindly.
19. What would you improve further?
Possible improvements include more complete and officially maintained reference data, accessibility auditing, larger batch processing and authorized company registry verification.
---
Part 6 - Live coding tasks they might ask
They may not ask you to build another entire application. Prepare for changes to your existing project.
Possible task	File to modify
Increase the batch limit	`validator.js`
Add a state code	`validator.js`
Add a company type	`validator.js`
Add a validation rule	`validator.js`
Change pagination from 25 to 50	`app.js`
Change the website colours	`styles.css`
Modify the result table	`app.js`
Add a new automated test	`validator.test.js`
Example live modification
If they ask you to show 50 results per page instead of 25, locate:

Change it to:

Then test it using more than 50 identifiers.
This is why understanding the project structure is important.
---
Part 7 - Learn through a small mock test
Try answering these without looking at the explanations above.
{@body const questions = [{q:"How many characters does a CIN contain?",o:["15","21","22","8"],a:1,e:"A CIN consists of six segments totalling 21 characters."},{q:"Does an LLPIN encode the incorporation year?",o:["Yes","No"],a:1,e:"The LLPIN format does not encode the year."},{q:"Which file contains the core validation logic?",o:["styles.css","index.html","validator.js","README.md"],a:2,e:"validator.js contains the core validation and batch-processing logic."},{q:"Why do we use a JavaScript Map?",o:["To style the page","To detect duplicates efficiently","To connect to MCA","To host the website"],a:1,e:"A Map tracks each normalized identifier and its first occurrence."},{q:"Does passing format validation prove a company exists?",o:["Yes","No"],a:1,e:"Actual company existence requires authoritative registry verification."},{q:"Why did we avoid a backend?",o:["JavaScript cannot use databases","The current validation can run entirely in the browser","Backends cannot validate strings"],a:1,e:"The task is deterministic and needs no remote data."},{q:"Why validate segments individually?",o:["To give precise error messages","To increase processing time","To create random CINs"],a:0,e:"Segment-wise checks provide actionable error details."},{q:"Where should you change the page size?",o:["validator.test.js","README.md","app.js","server.js"],a:2,e:"PAGE_SIZE is defined in app.js."}]}
{@body const [answers,setAnswers] = DIL.useState({})}
<card gap={3}>
<row align="center">
<title>FileSure interview practice</title>
<spacer/>
<badge>{Object.keys(answers).length}/8 answered</badge>
</row>
<box height={2} radius="full" background="surface-tertiary" clip><box height="100%" background="#16845B" width={`${Object.keys(answers).length/8\*100}%`}/></box>
{#each questions as q,i}
<box gap={2} key={i}>
<text weight="medium">{i+1}. {q.q}</text>
<radio-group direction="col" value={answers\[i]===undefined?"":String(answers\[i])} onChange={v=>setAnswers(old=>({...old,\[i]:Number(v)}))}>
{#each q.o as opt,j}
<radio value={String(j)}>{opt}</radio>
{/each}
</radio-group>
{#if answers\[i]!==undefined}
<text size="sm" color={answers\[i]===q.a?"success":"danger"}>{answers\[i]===q.a?"Correct!":"Not quite."} {q.e}</text>
{/if}
</box>
{#if i<questions.length-1}<divider/>{/if}
{/each}
{#if Object.keys(answers).length===8}
<title color="success">Score: {questions.filter((q,i)=>answers\[i]===q.a).length}/8</title>
{/if}
<button block variant="outline" onClick={()=>setAnswers({})}>Try again</button>
</card>
Part 8 - How to record your demo video
FileSure specifically says not to read an AI-written script. Therefore, use the following as a recording outline, not something to memorize word for word.
Five-minute video structure
<box gap={3}>
  {#each \[{time:"0:00-0:30",t:"Introduction and problem",d:"Introduce yourself briefly and explain who needs a batch identifier checker and why."},{time:"0:30-1:15",t:"Show the working application",d:"Open RegistryLens and validate a mixture of CINs and LLPINs."},{time:"1:15-2:00",t:"Demonstrate error handling",d:"Show invalid state codes, future years, missing hyphens and duplicate identifiers."},{time:"2:00-3:00",t:"Explain the architecture",d:"Open GitHub or VS Code. Explain input parsing, validation, UI rendering and the reason for browser-side processing."},{time:"3:00-3:45",t:"Show testing",d:"Run npm test. Explain the A1A-1234 classification issue and its regression test."},{time:"3:45-4:30",t:"Explain AI collaboration",d:"Discuss your actual prompts, what you learned, what you checked and any improvements you personally requested."},{time:"4:30-5:00",t:"Limitations and conclusion",d:"Explain format versus registry verification and one meaningful future improvement."}] as item}
    <row align="start" gap={3}>
      <box background="surface-secondary" radius="md" padding={2} width="102px"><text size="sm" weight="medium" textAlign="center" tabularNums>{item.time}</text></box>
      <box flex={1} gap={1}><text weight="medium">{item.t}</text><caption>{item.d}</caption></box>
    </row>
  {/each}
</box>
Recording checklist
Use a laptop and a quiet environment.
Enable your camera and microphone.
Share your screen using Loom or another screen recorder.
Keep your deployed website, GitHub repository and VS Code ready.
Speak naturally in simple English.
Upload the recording with public link access.
Check that the video opens without requiring a login.
Don't worry about having a perfect English accent. They are assessing your technical understanding and communication.
Part 9 - Our next preparation steps
I suggest we follow this order before the submission deadline:
Task	Time
Understand CIN and LLPIN fundamentals	20 minutes
Understand the validation code	30 minutes
Independently test the website	20 minutes
Practise a live code modification	30 minutes
Mock technical interview	20 minutes
Record the demo	15 minutes
Export AI chats and submit	15 minutes
You have already completed the application-development stage with AI assistance. The next stage is making sure you can confidently explain, verify and modify what was built.
I cannot guarantee selection, but this is a good opportunity for you because it directly involves software development, problem-solving and AI-assisted engineering.
Let's take it seriously and prepare for the interview, not just the submission.
---
User
give me the project link
---
ChatGPT
Live Project - RegistryLens
GitHub Repository
FileSure Submission Page
Deadline: Today, 31 December, 11:59 PM IST.
