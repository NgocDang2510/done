const dynamoDB = require("../config/aws")
const { v4: uuidv4 } = require("uuid")

const {
  ScanCommand,
  PutCommand,
  DeleteCommand,
  GetCommand,
  UpdateCommand
} = require("@aws-sdk/lib-dynamodb")

const TABLE_NAME = "EventTickets"

// GET ALL
exports.getAllTickets = async (req, res) => {
  const data = await dynamoDB.send(
    new ScanCommand({ TableName: TABLE_NAME })
  )
  res.render("index", { tickets: data.Items || [] })
}

// ADD
exports.addTicket = async (req, res) => {
  try {
    const {
      eventName,
      holderName,
      category,
      quantity,
      pricePerTicket,
      eventDate,
      status,
      imageUrl
    } = req.body

    if (quantity <= 0 || pricePerTicket <= 0) {
      throw new Error("Quantity & price must > 0")
    }

    const today = new Date().toISOString().split("T")[0]
    if (eventDate < today) throw new Error("Invalid date")

    const validCategory = ["Standard", "VIP", "VVIP"]
    if (!validCategory.includes(category)) throw new Error("Invalid category")

    const validStatus = ["Available", "SoldOut"]
    if (!validStatus.includes(status)) throw new Error("Invalid status")

    const ticket = {
      ticketId: uuidv4(),
      eventName,
      holderName,
      category,
      quantity: Number(quantity),
      pricePerTicket: Number(pricePerTicket),
      eventDate,
      status,
      imageUrl,
      createdAt: new Date().toISOString()
    }

    await dynamoDB.send(
      new PutCommand({
        TableName: TABLE_NAME,
        Item: ticket
      })
    )

    res.redirect("/")
  } catch (err) {
    res.send(err.message)
  }
}

// DELETE
exports.deleteTicket = async (req, res) => {
  await dynamoDB.send(
    new DeleteCommand({
      TableName: TABLE_NAME,
      Key: { ticketId: req.params.id }
    })
  )
  res.redirect("/")
}

// GET EDIT
exports.getEditForm = async (req, res) => {
  const data = await dynamoDB.send(
    new GetCommand({
      TableName: TABLE_NAME,
      Key: { ticketId: req.params.id }
    })
  )

  res.render("edit", { ticket: data.Item })
}

// UPDATE
exports.updateTicket = async (req, res) => {
  try {
    const {
      eventName,
      holderName,
      category,
      quantity,
      pricePerTicket,
      eventDate,
      status,
      imageUrl
    } = req.body

    // 👇 THÊM Ở ĐÂY
    const quantityNum = Number(quantity)
    const priceNum = Number(pricePerTicket)

    if (isNaN(quantityNum) || isNaN(priceNum)) {
      return res.send("Quantity và Price phải là số hợp lệ")
    }

    await dynamoDB.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { ticketId: req.params.id },
        UpdateExpression: `
          SET eventName=:e,
              holderName=:h,
              category=:c,
              quantity=:q,
              pricePerTicket=:p,
              eventDate=:d,
              #st=:s,
              imageUrl=:i
        `,
        ExpressionAttributeNames: {
          "#st": "status"
        },
        ExpressionAttributeValues: {
          ":e": eventName,
          ":h": holderName,
          ":c": category,
          ":q": quantityNum,
          ":p": priceNum,
          ":d": eventDate,
          ":s": status,
          ":i": imageUrl
        }
      })
    )

    res.redirect("/")
  } catch (err) {
    console.error("UPDATE ERROR:", err)
    res.send(err.message)
  }
}

// SEARCH
exports.searchTickets = async (req, res) => {
  const keyword = req.query.keyword.toLowerCase()

  const data = await dynamoDB.send(
    new ScanCommand({ TableName: TABLE_NAME })
  )

  const result = data.Items.filter(t =>
    t.eventName.toLowerCase().includes(keyword) ||
    t.holderName.toLowerCase().includes(keyword)
  )

  res.render("index", { tickets: result })
}