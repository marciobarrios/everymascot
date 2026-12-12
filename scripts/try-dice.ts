import { renderDicebearSvg } from "../lib/dicebear";

async function main() {
  const accented = await renderDicebearSvg({
    slug: "lorelei",
    seed: "Padelaso",
    size: 128,
    accent: true,
    animated: false,
  });
  const plain = await renderDicebearSvg({
    slug: "bottts",
    seed: "Padelaso",
    size: 128,
    accent: false,
    animated: false,
  });
  const animated = await renderDicebearSvg({
    slug: "critters",
    seed: "Padelaso",
    size: 128,
    accent: true,
    animated: true,
  });
  console.log("lorelei accent", accented.includes("e7f3ec"), accented.length);
  console.log("bottts", plain.startsWith("<svg"), plain.length);
  console.log("critters", animated.includes("<svg"), animated.length);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
