// Application generator library
import { db } from '../db';
import { GeneratedAppConfig, ProgrammingLanguage, FileNode } from '../types';
import { revalidatePath } from 'next/cache';

// Project templates for different languages
const PROJECT_TEMPLATES: Record<ProgrammingLanguage, {
  defaultFramework: string;
  frameworks: string[];
  files: (name: string, framework: string) => { path: string; content: string }[];
}> = {
  python: {
    defaultFramework: 'fastapi',
    frameworks: ['fastapi', 'flask', 'django', 'cli', 'none'],
    files: (name, framework) => {
      const files: { path: string; content: string }[] = [
        { path: 'README.md', content: `# ${name}\n\nGenerated application.` },
        { path: 'requirements.txt', content: framework === 'fastapi' ? 'fastapi\nuvicorn\n' : framework === 'flask' ? 'flask\n' : '' },
        { path: '.gitignore', content: '__pycache__/\n*.pyc\n.env\nvenv/\n' },
      ];
      
      if (framework === 'fastapi') {
        files.push({ path: 'main.py', content: `from fastapi import FastAPI

app = FastAPI(title="${name}")

@app.get("/")
async def root():
    return {"message": "Hello World"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
` });
        files.push({ path: 'api/routes.py', content: `from fastapi import APIRouter

router = APIRouter()

@router.get("/items")
async def get_items():
    return []
` });
      } else if (framework === 'flask') {
        files.push({ path: 'app.py', content: `from flask import Flask, jsonify

app = Flask(__name__)

@app.route("/")
def root():
    return jsonify({"message": "Hello World"})

if __name__ == "__main__":
    app.run(debug=True)
` });
      } else {
        files.push({ path: 'main.py', content: `def main():
    print("Hello from ${name}")

if __name__ == "__main__":
    main()
` });
      }
      
      return files;
    },
  },
  javascript: {
    defaultFramework: 'express',
    frameworks: ['express', 'react', 'vue', 'none'],
    files: (name, framework) => {
      const files: { path: string; content: string }[] = [
        { path: 'README.md', content: `# ${name}\n\nGenerated application.` },
        { path: 'package.json', content: JSON.stringify({
          name: name.toLowerCase().replace(/\s+/g, '-'),
          version: '1.0.0',
          scripts: framework === 'express' ? { start: 'node index.js', dev: 'nodemon index.js' } : {},
        }, null, 2) },
        { path: '.gitignore', content: 'node_modules/\n.env\n' },
      ];
      
      if (framework === 'express') {
        files.push({ path: 'index.js', content: `const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Hello World' });
});

app.listen(PORT, () => {
  console.log(\`Server running on port \${PORT}\`);
});
` });
      } else if (framework === 'react') {
        files.push({ path: 'src/App.jsx', content: `import React from 'react';

function App() {
  return (
    <div className="App">
      <h1>${name}</h1>
    </div>
  );
}

export default App;
` });
        files.push({ path: 'src/index.jsx', content: `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
` });
      }
      
      return files;
    },
  },
  typescript: {
    defaultFramework: 'express',
    frameworks: ['express', 'nextjs', 'nest', 'none'],
    files: (name, framework) => {
      const files: { path: string; content: string }[] = [
        { path: 'README.md', content: `# ${name}\n\nGenerated application.` },
        { path: 'package.json', content: JSON.stringify({
          name: name.toLowerCase().replace(/\s+/g, '-'),
          version: '1.0.0',
          scripts: { build: 'tsc', start: 'node dist/index.js' },
          devDependencies: { typescript: '^5.0.0', '@types/node': '^20.0.0' },
        }, null, 2) },
        { path: 'tsconfig.json', content: JSON.stringify({
          compilerOptions: {
            target: 'ES2020',
            module: 'commonjs',
            outDir: './dist',
            rootDir: './src',
            strict: true,
            esModuleInterop: true,
          },
        }, null, 2) },
        { path: '.gitignore', content: 'node_modules/\ndist/\n.env\n' },
      ];
      
      if (framework === 'express') {
        files.push({ path: 'src/index.ts', content: `import express, { Request, Response } from 'express';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req: Request, res: Response) => {
  res.json({ message: 'Hello World' });
});

app.listen(PORT, () => {
  console.log(\`Server running on port \${PORT}\`);
});
` });
      } else {
        files.push({ path: 'src/index.ts', content: `console.log("Hello from ${name}");
` });
      }
      
      return files;
    },
  },
  go: {
    defaultFramework: 'gin',
    frameworks: ['gin', 'echo', 'fiber', 'none'],
    files: (name, framework) => {
      const files: { path: string; content: string }[] = [
        { path: 'README.md', content: `# ${name}\n\nGenerated application.` },
        { path: 'go.mod', content: `module ${name.toLowerCase().replace(/\s+/g, '-')}\n\ngo 1.21\n` },
        { path: '.gitignore', content: '*.exe\n*.exe~\n*.dll\n*.so\n*.dylib\n' },
      ];
      
      if (framework === 'gin') {
        files.push({ path: 'main.go', content: `package main

import (
    "github.com/gin-gonic/gin"
)

func main() {
    r := gin.Default()
    r.GET("/", func(c *gin.Context) {
        c.JSON(200, gin.H{"message": "Hello World"})
    })
    r.Run(":8080")
}
` });
      } else {
        files.push({ path: 'main.go', content: `package main

import "fmt"

func main() {
    fmt.Println("Hello from ${name}")
}
` });
      }
      
      return files;
    },
  },
  rust: {
    defaultFramework: 'actix',
    frameworks: ['actix', 'axum', 'rocket', 'none'],
    files: (name, framework) => {
      const files: { path: string; content: string }[] = [
        { path: 'README.md', content: `# ${name}\n\nGenerated application.` },
        { path: 'Cargo.toml', content: `[package]
name = "${name.toLowerCase().replace(/\s+/g, '-')}"
version = "0.1.0"
edition = "2021"

[dependencies]
${framework === 'actix' ? 'actix-web = "4"' : framework === 'axum' ? 'axum = "0.7"' : framework === 'rocket' ? 'rocket = "0.5"' : ''}
` },
        { path: '.gitignore', content: '/target\nCargo.lock\n' },
      ];
      
      if (framework === 'actix') {
        files.push({ path: 'src/main.rs', content: `use actix_web::{get, App, HttpServer, Responder};

#[get("/")]
async fn hello() -> impl Responder {
    "Hello World"
}

#[actix_web::main]
async fn main() -> std::io::Result<()> {
    HttpServer::new(|| {
        App::new().service(hello)
    })
    .bind(("127.0.0.1", 8080))?
    .run()
    .await
}
` });
      } else {
        files.push({ path: 'src/main.rs', content: `fn main() {
    println!("Hello from ${name}");
}
` });
      }
      
      return files;
    },
  },
  java: {
    defaultFramework: 'spring',
    frameworks: ['spring', 'quarkus', 'none'],
    files: (name, framework) => {
      const files: { path: string; content: string }[] = [
        { path: 'README.md', content: `# ${name}\n\nGenerated application.` },
        { path: '.gitignore', content: '*.class\n*.jar\n/target/\n' },
      ];
      
      if (framework === 'spring') {
        files.push({ path: 'pom.xml', content: `<?xml version="1.0" encoding="UTF-8"?>
<project>
    <modelVersion>4.0.0</modelVersion>
    <groupId>com.example</groupId>
    <artifactId>${name.toLowerCase().replace(/\s+/g, '-')}</artifactId>
    <version>1.0.0</version>
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.2.0</version>
    </parent>
    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
    </dependencies>
</project>
` });
        files.push({ path: 'src/main/java/com/example/Application.java', content: `package com.example;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@SpringBootApplication
@RestController
public class Application {
    public static void main(String[] args) {
        SpringApplication.run(Application.class, args);
    }
    
    @GetMapping("/")
    public String hello() {
        return "Hello World";
    }
}
` });
      } else {
        files.push({ path: 'src/Main.java', content: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from ${name}");
    }
}
` });
      }
      
      return files;
    },
  },
  csharp: {
    defaultFramework: 'aspnet',
    frameworks: ['aspnet', 'none'],
    files: (name, framework) => {
      const files: { path: string; content: string }[] = [
        { path: 'README.md', content: `# ${name}\n\nGenerated application.` },
        { path: '.gitignore', content: 'bin/\nobj/\n' },
      ];
      
      if (framework === 'aspnet') {
        files.push({ path: `${name}.csproj`, content: `<Project Sdk="Microsoft.NET.Sdk.Web">
  <PropertyGroup>
    <TargetFramework>net8.0</TargetFramework>
  </PropertyGroup>
</Project>
` });
        files.push({ path: 'Program.cs', content: `var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapGet("/", () => "Hello World");

app.Run();
` });
      } else {
        files.push({ path: `${name}.csproj`, content: `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net8.0</TargetFramework>
  </PropertyGroup>
</Project>
` });
        files.push({ path: 'Program.cs', content: `Console.WriteLine("Hello from ${name}");
` });
      }
      
      return files;
    },
  },
};

export async function createGeneratedApp(data: {
  name: string;
  language: ProgrammingLanguage;
  framework?: string;
  description?: string;
  prompt: string;
}): Promise<GeneratedAppConfig> {
  const template = PROJECT_TEMPLATES[data.language];
  const framework = data.framework || template.defaultFramework;
  
  const app = await db.generatedApp.create({
    data: {
      name: data.name,
      language: data.language,
      framework,
      description: data.description,
      prompt: data.prompt,
      status: 'pending',
    },
  });
  
  revalidatePath('/');
  return app as unknown as GeneratedAppConfig;
}

export async function getGeneratedApps(): Promise<GeneratedAppConfig[]> {
  const apps = await db.generatedApp.findMany({
    orderBy: { createdAt: 'desc' },
  });
  
  return apps.map((a) => ({
    ...a,
    structure: a.structure ? JSON.parse(a.structure) : undefined,
    code: a.code ? JSON.parse(a.code) : undefined,
    status: a.status as 'pending' | 'generating' | 'completed' | 'failed',
  })) as unknown as GeneratedAppConfig[];
}

export async function getGeneratedApp(id: string): Promise<GeneratedAppConfig | null> {
  const app = await db.generatedApp.findUnique({
    where: { id },
  });
  
  if (!app) return null;
  
  return {
    ...app,
    structure: app.structure ? JSON.parse(app.structure) : undefined,
    code: app.code ? JSON.parse(app.code) : undefined,
    status: app.status as 'pending' | 'generating' | 'completed' | 'failed',
  } as unknown as GeneratedAppConfig;
}

export async function updateGeneratedApp(
  id: string,
  data: Partial<{
    name: string;
    framework: string;
    description: string;
    structure: FileNode[];
    code: Record<string, string>;
    status: 'pending' | 'generating' | 'completed' | 'failed';
    downloadUrl: string;
  }>
): Promise<GeneratedAppConfig> {
  const updateData: Record<string, unknown> = { ...data };
  
  if (data.structure) {
    updateData.structure = JSON.stringify(data.structure);
  }
  if (data.code) {
    updateData.code = JSON.stringify(data.code);
  }
  
  const app = await db.generatedApp.update({
    where: { id },
    data: updateData,
  });
  
  revalidatePath('/');
  return {
    ...app,
    structure: app.structure ? JSON.parse(app.structure) : undefined,
    code: app.code ? JSON.parse(app.code) : undefined,
    status: app.status as 'pending' | 'generating' | 'completed' | 'failed',
  } as unknown as GeneratedAppConfig;
}

export async function deleteGeneratedApp(id: string): Promise<void> {
  await db.generatedApp.delete({
    where: { id },
  });
  
  revalidatePath('/');
}

export async function generateAppCode(id: string): Promise<GeneratedAppConfig> {
  const app = await getGeneratedApp(id);
  
  if (!app) {
    throw new Error('App not found');
  }
  
  // Update status to generating
  await updateGeneratedApp(id, { status: 'generating' });
  
  try {
    const template = PROJECT_TEMPLATES[app.language as ProgrammingLanguage];
    const framework = app.framework || template.defaultFramework;
    
    // Generate template files
    const files = template.files(app.name, framework);
    
    // Convert to code record
    const code: Record<string, string> = {};
    files.forEach((file) => {
      code[file.path] = file.content;
    });
    
    // Build file structure
    const structure: FileNode[] = buildFileStructure(files);
    
    // Update with generated code
    const updatedApp = await updateGeneratedApp(id, {
      code,
      structure,
      status: 'completed',
    });
    
    return updatedApp;
  } catch (error) {
    await updateGeneratedApp(id, { status: 'failed' });
    throw error;
  }
}

function buildFileStructure(files: { path: string; content: string }[]): FileNode[] {
  const root: FileNode[] = [];
  const nodeMap = new Map<string, FileNode>();
  
  files.forEach((file) => {
    const parts = file.path.split('/');
    let currentPath = '';
    
    parts.forEach((part, index) => {
      const isFile = index === parts.length - 1;
      currentPath = currentPath ? `${currentPath}/${part}` : part;
      
      if (!nodeMap.has(currentPath)) {
        const node: FileNode = {
          name: part,
          path: currentPath,
          type: isFile ? 'file' : 'directory',
          extension: isFile ? part.split('.').pop() : undefined,
          children: isFile ? undefined : [],
        };
        
        nodeMap.set(currentPath, node);
        
        if (index === 0) {
          root.push(node);
        } else {
          const parentPath = parts.slice(0, index).join('/');
          const parent = nodeMap.get(parentPath);
          if (parent && parent.children) {
            parent.children.push(node);
          }
        }
      }
    });
  });
  
  return root;
}

export { PROJECT_TEMPLATES };
