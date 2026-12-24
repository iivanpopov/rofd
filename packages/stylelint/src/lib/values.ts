const COLOR_PROPERTIES = new Set([
  "color",
  "background",
  "background-color",
  "border",
  "border-top",
  "border-right",
  "border-bottom",
  "border-left",
  "border-inline",
  "border-inline-start",
  "border-inline-end",
  "border-block",
  "border-block-start",
  "border-block-end",
  "border-color",
  "border-top-color",
  "border-right-color",
  "border-bottom-color",
  "border-left-color",
  "outline",
  "outline-color",
  "fill",
  "stroke",
  "caret-color",
  "accent-color",
  "text-decoration-color",
  "column-rule-color",
  "box-shadow",
])

const RAW_HEX_COLOR = /#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g
const RAW_FUNCTION_COLOR = /\b(?:rgba?|hsla?|hwb|oklch|oklab|lch|lab|color)\s*\(/gi

const NAMED_COLORS = new Set([
  "aliceblue",
  "antiquewhite",
  "aqua",
  "aquamarine",
  "azure",
  "beige",
  "bisque",
  "black",
  "blanchedalmond",
  "blue",
  "blueviolet",
  "brown",
  "burlywood",
  "cadetblue",
  "chartreuse",
  "chocolate",
  "coral",
  "cornflowerblue",
  "cornsilk",
  "crimson",
  "cyan",
  "darkblue",
  "darkcyan",
  "darkgoldenrod",
  "darkgray",
  "darkgreen",
  "darkgrey",
  "darkkhaki",
  "darkmagenta",
  "darkolivegreen",
  "darkorange",
  "darkorchid",
  "darkred",
  "darksalmon",
  "darkseagreen",
  "darkslateblue",
  "darkslategray",
  "darkslategrey",
  "darkturquoise",
  "darkviolet",
  "deeppink",
  "deepskyblue",
  "dimgray",
  "dimgrey",
  "dodgerblue",
  "firebrick",
  "floralwhite",
  "forestgreen",
  "fuchsia",
  "gainsboro",
  "ghostwhite",
  "gold",
  "goldenrod",
  "gray",
  "green",
  "greenyellow",
  "grey",
  "honeydew",
  "hotpink",
  "indianred",
  "indigo",
  "ivory",
  "khaki",
  "lavender",
  "lavenderblush",
  "lawngreen",
  "lemonchiffon",
  "lightblue",
  "lightcoral",
  "lightcyan",
  "lightgoldenrodyellow",
  "lightgray",
  "lightgreen",
  "lightgrey",
  "lightpink",
  "lightsalmon",
  "lightseagreen",
  "lightskyblue",
  "lightslategray",
  "lightslategrey",
  "lightsteelblue",
  "lightyellow",
  "lime",
  "limegreen",
  "linen",
  "magenta",
  "maroon",
  "mediumaquamarine",
  "mediumblue",
  "mediumorchid",
  "mediumpurple",
  "mediumseagreen",
  "mediumslateblue",
  "mediumspringgreen",
  "mediumturquoise",
  "mediumvioletred",
  "midnightblue",
  "mintcream",
  "mistyrose",
  "moccasin",
  "navajowhite",
  "navy",
  "oldlace",
  "olive",
  "olivedrab",
  "orange",
  "orangered",
  "orchid",
  "palegoldenrod",
  "palegreen",
  "paleturquoise",
  "palevioletred",
  "papayawhip",
  "peachpuff",
  "peru",
  "pink",
  "plum",
  "powderblue",
  "purple",
  "rebeccapurple",
  "red",
  "rosybrown",
  "royalblue",
  "saddlebrown",
  "salmon",
  "sandybrown",
  "seagreen",
  "seashell",
  "sienna",
  "silver",
  "skyblue",
  "slateblue",
  "slategray",
  "slategrey",
  "snow",
  "springgreen",
  "steelblue",
  "tan",
  "teal",
  "thistle",
  "tomato",
  "turquoise",
  "violet",
  "wheat",
  "white",
  "whitesmoke",
  "yellow",
  "yellowgreen",
])

export const isColorProperty = (prop: string): boolean => {
  const lower = prop.toLowerCase()
  if (lower.startsWith("--")) return false
  return COLOR_PROPERTIES.has(lower)
}

export const stripVarCalls = (value: string): string => {
  let result = ""
  let i = 0

  while (i < value.length) {
    if (
      value.slice(i, i + 4).toLowerCase() === "var(" &&
      (i === 0 || !/[a-z0-9_-]/i.test(value[i - 1]))
    ) {
      let depth = 1
      i += 4
      while (i < value.length && depth > 0) {
        if (value[i] === "(") depth += 1
        else if (value[i] === ")") depth -= 1
        i += 1
      }
      result += " "
      continue
    }

    result += value[i]
    i += 1
  }

  return result
}

const stripUrlCalls = (value: string): string => value.replaceAll(/\burl\([^)]*\)/gi, " ")

export const findRawColors = (value: string): string[] => {
  const cleaned = stripUrlCalls(stripVarCalls(value))
  const matches: string[] = []

  for (const match of cleaned.matchAll(RAW_HEX_COLOR)) {
    matches.push(match[0])
  }

  for (const match of cleaned.matchAll(RAW_FUNCTION_COLOR)) {
    matches.push(match[0].replace(/\s*\($/, "()"))
  }

  const wordRegex = /\b[a-z]+\b/gi
  for (const match of cleaned.matchAll(wordRegex)) {
    const word = match[0]
    const index = match.index ?? 0
    const prevChar = index > 0 ? cleaned[index - 1] : ""
    const nextChar = index + word.length < cleaned.length ? cleaned[index + word.length] : ""
    if (prevChar === "-" || nextChar === "-" || nextChar === "(") continue
    if (NAMED_COLORS.has(word.toLowerCase())) {
      matches.push(word)
    }
  }

  return matches
}
