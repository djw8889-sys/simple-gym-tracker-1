import app from "./app";

const port = parseInt(process.env.PORT || "3000");
app.listen(port, () => {
  console.log(`[api] server listening on port ${port}`);
});
