const express = require("express")
const router = express.Router()
const controller = require("../controllers/ticketController")

router.get("/", controller.getAllTickets)

router.get("/add", (req, res) => res.render("add"))
router.post("/add", controller.addTicket)

router.get("/edit/:id", controller.getEditForm)
router.post("/edit/:id", controller.updateTicket)

router.get("/delete/:id", controller.deleteTicket)

router.get("/search", controller.searchTickets)

module.exports = router