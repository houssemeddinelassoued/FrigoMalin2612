import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { ESLint } from 'eslint'
import * as prettier from 'prettier'

const filePathKeys = new Set([
  'file',
  'file_name',
  'file_path',
  'filename',
  'filepath',
  'path',
  'target_file',
  'targetfile',
])

function collectFilePaths(value, key = '') {
  if (typeof value === 'string') {
    return filePathKeys.has(key.toLowerCase()) ? [value] : []
  }

  if (Array.isArray(value)) {
    return value.flatMap((item) => collectFilePaths(item))
  }

  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([childKey, childValue]) =>
      collectFilePaths(childValue, childKey),
    )
  }

  return []
}

function isWithinDirectory(directory, filePath) {
  const relativePath = path.relative(directory, filePath)
  return (
    relativePath !== '' &&
    relativePath !== '..' &&
    !relativePath.startsWith(`..${path.sep}`) &&
    !path.isAbsolute(relativePath)
  )
}

function getChangedFiles(event, workspaceRoot) {
  const args = event.toolArgs ?? event.tool_input
  const paths = [...new Set(collectFilePaths(args))]

  if (paths.length === 0) {
    throw new Error('No edited file path was found in the tool arguments.')
  }

  const realWorkspaceRoot = realpathSync(workspaceRoot)

  return paths.map((filePath) => {
    const resolvedPath = path.resolve(workspaceRoot, filePath)

    if (!existsSync(resolvedPath)) {
      throw new Error(`The edited file does not exist: ${filePath}`)
    }

    const realFilePath = realpathSync(resolvedPath)
    if (!isWithinDirectory(realWorkspaceRoot, realFilePath)) {
      throw new Error(`The edited file is outside the workspace: ${filePath}`)
    }

    return realFilePath
  })
}

async function formatFiles(files, workspaceRoot) {
  const eslintFiles = files.filter((filePath) =>
    ['.ts', '.tsx'].includes(path.extname(filePath).toLowerCase()),
  )
  let lintErrors = ''

  if (eslintFiles.length > 0) {
    const eslint = new ESLint({ cwd: workspaceRoot, fix: true })
    const results = await eslint.lintFiles(eslintFiles)
    await ESLint.outputFixes(results)

    if (results.some((result) => result.errorCount > 0)) {
      const formatter = await eslint.loadFormatter('stylish')
      lintErrors = formatter.format(results)
    }
  }

  for (const filePath of files) {
    const fileInfo = await prettier.getFileInfo(filePath, {
      resolveConfig: true,
    })
    if (fileInfo.ignored || !fileInfo.inferredParser) {
      continue
    }

    const config = await prettier.resolveConfig(filePath)
    const source = readFileSync(filePath, 'utf8')
    const formatted = await prettier.format(source, {
      ...config,
      filepath: filePath,
      semi: false,
      singleQuote: true,
    })

    if (formatted !== source) {
      writeFileSync(filePath, formatted)
    }
  }

  if (lintErrors) {
    throw new Error(
      `ESLint still reports errors after auto-fixing:\n${lintErrors}`,
    )
  }
}

async function main() {
  const chunks = []
  for await (const chunk of process.stdin) {
    chunks.push(chunk)
  }

  const event = JSON.parse(Buffer.concat(chunks).toString('utf8'))
  const workspaceRoot = event.cwd

  if (typeof workspaceRoot !== 'string' || workspaceRoot.length === 0) {
    throw new Error('The hook event does not include a valid workspace path.')
  }

  const files = getChangedFiles(event, workspaceRoot)
  await formatFiles(files, workspaceRoot)
  process.stdout.write('{}\n')
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error)
  process.stderr.write(`Quality hook failed: ${message}\n`)
  process.stdout.write(`${JSON.stringify({ additionalContext: message })}\n`)
})
