// Turns ajv errors for day.schema.json into short messages a content editor can act on.

/** "/tasks/1/hints" -> "tasks[1].hints" */
export function fieldPath(instancePath) {
  return instancePath
    .split("/")
    .slice(1)
    .map((s) => (/^\d+$/.test(s) ? `[${s}]` : `.${s}`))
    .join("")
    .replace(/^\./, "");
}

const kindsOf = (oneOf, definitions) => oneOf.map((s) => definitions[s.$ref.split("/").pop()].properties.kind.const);

function countMessage(s, data) {
  return s.minItems === s.maxItems
    ? `must have exactly ${s.minItems} items, has ${data.length}`
    : `must have ${s.minItems}–${s.maxItems} items, has ${data.length}`;
}

/** One ajv error (compiled with `verbose: true`) as a message; `definitions` names the task kinds. */
export function schemaMessage(e, definitions) {
  const s = e.parentSchema ?? {};
  switch (e.keyword) {
    case "required":
      return `missing field "${e.params.missingProperty}"`;
    case "additionalProperties":
      return `unknown field "${e.params.additionalProperty}"`;
    case "enum":
      return `${JSON.stringify(e.data)} is not allowed; use one of: ${e.params.allowedValues.join(", ")}`;
    case "const":
      return `must be ${JSON.stringify(e.params.allowedValue)}, got ${JSON.stringify(e.data)}`;
    case "discriminator":
      return `kind ${JSON.stringify(e.data?.kind)} is not allowed here; use one of: ${kindsOf(s.oneOf, definitions).join(", ")}`;
    case "minItems":
    case "maxItems":
      return countMessage(s, e.data);
    case "pattern":
      return e.schema === "\\S" ? "must not be blank" : `${JSON.stringify(e.data)} must be lowercase words joined by hyphens`;
    case "minimum":
      return `must be ${e.params.limit} or more, got ${e.data}`;
    case "type":
      return `must be ${e.params.type === "integer" ? "a whole number" : `a ${e.params.type}`}, got ${JSON.stringify(e.data)}`;
    default:
      return e.message;
  }
}
