/* Where the comics library lives. The same public (anon) key as LexForge's index.html;
   it can only call the library's functions, never read the tables directly. */
var CC = (typeof window !== "undefined" ? window : globalThis).CC ||
  ((typeof window !== "undefined" ? window : globalThis).CC = {});
CC.config = {
  url: "https://dxxswzkumusbxncptevb.supabase.co",
  key: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4eHN3emt1bXVzYnhuY3B0ZXZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkwNjkzNjUsImV4cCI6MjA5NDY0NTM2NX0.qowovEC-wB5dxKI7qPw_CQkv5yngdnPL1tg5YnX_0cA",
  liveBase: "https://lex-forge.vercel.app/comics/",
  // "Report a mistake": the Google Form's address (.../viewform) and the number after "entry." for its
  // "Which set or comic?" box. No link shows while either is empty. LexForge has its own two in index.html.
  reportForm: "",
  reportEntry: "",
};
