import { FunctionDeclaration, Type } from "@google/genai";
import { listProjectFiles, readProjectFile, writeProjectFile } from "./projectFiles.js";


export const fileTools: FunctionDeclaration[] = [
  {
    name: "listProjectFiles",
    description: "List all editable files in project/ with their relative paths.",
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
  {
    name: "readProjectFile",
    description: "Read the contents of a file inside project/ by relative path.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        path: {
          type: Type.STRING,
          description: "Relative path inside project/, e.g. src/App.tsx",
        },
      },
      required: ["path"],
    },
  },
  {
    name: "writeProjectFile",
    description: "Create or overwrite a file inside project/ with full text content.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        path: {
          type: Type.STRING,
          description: "Relative path inside project/, e.g. src/styles.css",
        },
        content: {
          type: Type.STRING,
          description: "Complete file content to write",
        },
      },
      required: ["path", "content"],
    },
  },
];


export async function executeTool(name: string, args: any) {
  switch (name) {
    case "listProjectFiles": {
      const files = await listProjectFiles();
      // Return paths (or full files) so the model can inspect the project
      return { files: files.map((f) => f.path) };
    }
    case "readProjectFile": {
      return await readProjectFile(args.path);
    }
    case "writeProjectFile": {
      return await writeProjectFile(args.path, args.content);
    }
    default:
      return { error: `Unknown tool: ${name}` };
  }
}