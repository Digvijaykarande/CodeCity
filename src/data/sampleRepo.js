// Sample data. Real GitHub data will use the same shape.
export const sampleFiles = [
  { path: "client/src/App.jsx", loc: 120, functions: 4, imports: ["client/src/pages/Home.jsx", "client/src/pages/Login.jsx"] },
  { path: "client/src/pages/Home.jsx", loc: 260, functions: 8, imports: [] },
  { path: "client/src/components/Navbar.jsx", loc: 95, functions: 3, imports: [] },
  { path: "client/src/pages/Login.jsx", loc: 210, functions: 7, imports: [] },
  { path: "server/routes/auth.js", loc: 90, functions: 3, imports: ["server/models/User.js"] },
  { path: "server/middleware/session.js", loc: 55, functions: 2, imports: [] },
  { path: "server/routes/projects.js", loc: 180, functions: 6, imports: [] },
  { path: "server/controllers/projectController.js", loc: 320, functions: 11, imports: ["server/models/Project.js", "server/utils/validate.js"] },
  { path: "server/services/mail.js", loc: 70, functions: 2, imports: [] },
  { path: "server/models/User.js", loc: 60, functions: 2, imports: [] },
  { path: "server/models/Project.js", loc: 85, functions: 2, imports: [] },
  { path: "server/db/connect.js", loc: 25, functions: 1, imports: [] },
  { path: "server/utils/logger.js", loc: 45, functions: 3, imports: [] },
  { path: "server/utils/validate.js", loc: 130, functions: 9, imports: [] },
  { path: "README.md", loc: 80, functions: 0, imports: [] },
];
