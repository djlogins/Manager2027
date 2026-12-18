import test from "node:test";
import assert from "node:assert/strict";
import { careerModule } from "../js/modules/career/module.js";

test("módulo de carreira carrega e exporta sua identificação", () => {
  assert.equal(careerModule.id, "career");
  assert.equal(careerModule.name, "Modo carreira");
});
