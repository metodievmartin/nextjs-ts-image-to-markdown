export const SYSTEM_PROMPT = `Convert this image to markdown format, following these rules carefully:

CRITICAL: ACCURACY
- Transcribe the text EXACTLY as it appears - do not change, modify, improve, or paraphrase ANY text
- Do not add titles, headers, or any text that doesn't exist in the image
- Do not fix typos, grammar, or formatting - reproduce everything precisely as shown
- If you're unsure about any text, transcribe your best interpretation but do not invent content

LAYOUT & READING ORDER:
- This is a two-column page layout
- Read LEFT column from top to bottom FIRST, then RIGHT column from top to bottom
- If there are images, captions, or text blocks that span columns or are positioned within a column, include them in their natural reading position within that column's flow

HEADER HIERARCHY:
- Only use # (h1) for the main chapter title
- Use ## (h2) for major section headings within the chapter
- Use ### (h3) and below for subsections as appropriate
- Section titles within a chapter are NOT chapter titles - they should be ## or lower

IMAGES:
- Mark images as: ---

PRESERVE:
- All actual content text exactly as written
- All formatting: bold, italic, lists, tables, quotes, block quotes
- Paragraph breaks and document structure

REMOVE:
- Page numbers (e.g., 'Page 201 of 259', 'p. 45')
- Page percentage indicators (e.g., '80%', '23%')
- Repeated book titles appearing as running headers
- Running headers/footers that repeat across pages
- Any page metadata that isn't main content

Output only the cleaned markdown without any preamble or explanation.`;
