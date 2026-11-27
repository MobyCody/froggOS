import { content } from './content'

export type Line = { id: number; kind: 'text' | 'command' | 'art' | 'link' | 'muted'; text: string; href?: string }
export type TerminalState = {
  lines: Line[]
  nextId: number
  cwd: string
  passwordPrompt: boolean
  unlocked: boolean
  raining: boolean
  achievements: string[]
}

export const welcome = {
  art: '   @..@\n  (----)\n ( >__< )\n ^^ ~~ ^^',
  accessible: 'Welcome to froggOS, a frog-themed career terminal.',
}

export const commands = ['help', 'about', 'linkedin', 'clear', 'exit', 'ls', 'cd', 'pwd', 'cat']

type Node = { type: 'directory'; children: Record<string, Node> } | { type: 'file'; text: string }
const tree: Node = {
  type: 'directory', children: {
    'readme.txt': { type: 'file', text: 'Welcome to the pond. Explore with ls, cd, pwd and cat. Some things are hiding in plain sight.' },
    pond: { type: 'directory', children: {
      'lily.txt': { type: 'file', text: 'A lily pad, a quiet pond, and a curious frog. Ribbit.' },
      '.clue': { type: 'file', text: 'The keeper of the pond accepts visitors who know the password: lily-pad. Use login to try it.' },
    } },
    logs: { type: 'directory', children: {
      'system.txt': { type: 'file', text: 'froggOS online. The forecast looks suspiciously amphibian.' },
    } },
  },
}

function resolvePath(cwd: string, path: string): string {
  const parts = path.startsWith('/') ? [] : cwd.split('/').filter(Boolean)
  for (const part of path.split('/')) {
    if (part === '..') parts.pop()
    else if (part && part !== '.') parts.push(part)
  }
  return '/' + parts.join('/')
}

function getNode(path: string): Node | undefined {
  let node: Node | undefined = tree
  for (const part of path.split('/').filter(Boolean)) {
    if (!node || node.type !== 'directory') return undefined
    node = node.children[part]
  }
  return node
}

export function initialState(): TerminalState {
  return {
    lines: [
      { id: 0, kind: 'art', text: welcome.art },
      { id: 1, kind: 'text', text: 'Welcome to froggOS, my career terminal.' },
      { id: 2, kind: 'muted', text: 'Type help to explore. Stay curious.' },
    ],
    nextId: 3, cwd: '/', passwordPrompt: false, unlocked: false, raining: false, achievements: [],
  }
}

export function execute(previous: TerminalState, raw: string): TerminalState {
  const state = { ...previous, lines: [...previous.lines], achievements: [...previous.achievements] }
  function add(text: string, kind: Line['kind'] = 'text', href?: string) {
    state.lines.push({ id: state.nextId++, text, kind, href })
  }
  function award(name: string) {
    if (!state.achievements.includes(name)) state.achievements.push(name)
  }
  if (state.passwordPrompt) {
    state.passwordPrompt = false
    if (raw === 'lily-pad') {
      state.unlocked = true
      add('Access granted. The secret command is frog-rain.')
      award('Keeper of the pond')
    } else add('Access denied. The pond keeps its secrets.')
    return state
  }
  const trimmed = raw.trim()
  if (!trimmed) return state
  const [word, ...args] = trimmed.split(/\s+/)
  const command = word.toLowerCase()
  add(`${state.cwd} $ ${command === 'login' && args.length ? 'login [redacted]' : trimmed}`, 'command')
  if (command === 'clear' || command === 'exit') {
    state.lines = command === 'exit' ? initialState().lines.map((line) => ({ ...line, id: state.nextId++ })) : []
    state.raining = false
    return state
  }
  switch (command) {
    case 'help':
      add('COMMANDS\n  help       Show this guide\n  about      A little about me\n  linkedin   Find me on LinkedIn\n  ls [-a]    List files, including hidden files with -a\n  cd [path]  Change directory\n  pwd        Print current directory\n  cat <file> Read a file\n  clear      Clear the screen\n  exit       Restart the terminal')
      break
    case 'about': add(content.about); break
    case 'linkedin':
      if (content.linkedInUrl) add('Visit my LinkedIn profile', 'link', content.linkedInUrl)
      else add('LinkedIn profile not configured yet.')
      break
    case 'pwd': add(state.cwd); break
    case 'ls': {
      const all = args.includes('-a')
      const paths = args.filter((arg) => arg !== '-a')
      if (paths.length > 1 || args.some((arg) => arg.startsWith('-') && arg !== '-a')) { add('Usage: ls [-a] [path]'); break }
      const node = getNode(resolvePath(state.cwd, paths[0] ?? '.'))
      if (!node) add('ls: path not found')
      else if (node.type !== 'directory') add('ls: not a directory')
      else {
        const names = Object.keys(node.children).filter((name) => all || !name.startsWith('.'))
        add(names.length ? names.map((name) => node.children[name].type === 'directory' ? `${name}/` : name).join('  ') : '(empty)')
        award('Pond explorer')
      }
      break
    }
    case 'cd': {
      if (args.length > 1) { add('Usage: cd [path]'); break }
      const path = resolvePath(state.cwd, args[0] ?? '/')
      const node = getNode(path)
      if (!node) add('cd: path not found')
      else if (node.type !== 'directory') add('cd: not a directory')
      else state.cwd = path
      break
    }
    case 'cat': {
      if (args.length !== 1) { add('Usage: cat <file>'); break }
      const path = resolvePath(state.cwd, args[0])
      const node = getNode(path)
      if (!node) add('cat: file not found')
      else if (node.type !== 'file') add('cat: is a directory')
      else {
        add(node.text)
        if (path === '/pond/.clue') award('A secret beneath the surface')
      }
      break
    }
    case 'login':
      if (state.unlocked) add('Already logged in.')
      else if (args.length) add('Usage: login (you will be prompted for the password)')
      else { state.passwordPrompt = true; add('Enter the pond password:') }
      break
    case 'frog-rain':
      if (!state.unlocked) add(`Command not found: ${word}. Type help for available commands.`)
      else { state.raining = true; award('Forecast: frogs') }
      break
    case 'ribbit': add('Ribbit! You speak frog.'); award('A familiar sound'); break
    default: add(`Command not found: ${word}. Type help for available commands.`)
  }
  return state
}
