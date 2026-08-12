import("./server/serve.mjs").catch((error) => {
  console.error("Failed to start RIZ:", error);
  process.exit(1);
});
