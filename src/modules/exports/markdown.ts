export function markdownText(value: string) {
  return value.replace(/[\r\n]+/g, " ").replace(/[&<>]/g, char => (
    char === "&" ? "&amp;" : char === "<" ? "&lt;" : "&gt;"
  )).replace(/[\\`*_{}\[\]()#!|~]/g, "\\$&").replace(/^(?:[-+]|\d+\.)\s/, marker => (
    marker.replace(/[-+.]/, "\\$&")
  ));
}

export function fencedText(value: string) {
  const text = value.replace(/\r\n?/g, "\n");
  const longest = (text.match(/`+/g) ?? []).reduce((length, run) => Math.max(length, run.length), 2);
  const fence = "`".repeat(longest + 1);
  return [fence, text, fence].join("\n");
}

export function markdownDocument(title: string, sections: string[]) {
  return [`# ${title}`, ...sections].join("\n\n") + "\n";
}
