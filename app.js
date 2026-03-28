const express = require("express")
const app = express()
const path = require("path")

const ticketRoutes = require("./routes/ticketRoutes")

app.set("view engine", "ejs")
app.set("views", path.join(__dirname, "views"))

app.use(express.urlencoded({ extended: true }))

app.use("/", ticketRoutes)

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000")
})