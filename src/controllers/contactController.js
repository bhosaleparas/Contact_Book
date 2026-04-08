import prisma from "../db.js";

// 
const handleError = (res, error, message = "Internal server error") => {
  console.error(error);
  if (error.code === "P2002") {
    return res
      .status(409)
      .json({ error: "A contact with that email already exists." });
  }
  return res.status(500).json({ error: message });
};

//get all contact
export const getAllContacts = async (req, res) => {
  try {
    const contacts = await prisma.contact.findMany({
      orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
    });
    res.json(contacts);
  } catch (error) {
    handleError(res, error, "Failed to fetch contacts.");
  }
};

// single contact
export const getContactById = async (req, res) => {
  const id = parseInt(req.params.id);
  try {
    const contact = await prisma.contact.findUnique({ where: { id } });
    if (!contact) return res.status(404).json({ error: "Contact not found." });
    res.json(contact);
  } catch (error) {
    handleError(res, error, "Failed to fetch contact.");
  }
};

// search contacts 
export const searchContacts = async (req, res) => {
  const { q } = req.query;
  if (!q || q.trim() === "") {
    return res.status(400).json({ error: "Search query (q) is required." });
  }

  const term = q.trim();

  try {
    const contacts = await prisma.contact.findMany({
      where: {
        OR: [
          { firstName: { contains: term, mode: "insensitive" } },
          { lastName:  { contains: term, mode: "insensitive" } },
          { email:     { contains: term, mode: "insensitive" } },
          { phone:     { contains: term, mode: "insensitive" } },
          { company:   { contains: term, mode: "insensitive" } },
        ],
      },
      orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
    });
    res.json(contacts);
  } catch (error) {
    handleError(res, error, "Search failed.");
  }
};


//  create contact 
export const createContact = async (req, res) => {
  const { firstName, lastName, email, phone, address, company, notes } =
    req.body;

  if (!firstName?.trim() || !lastName?.trim()) {
    return res
      .status(400)
      .json({ error: "First name and last name are required." });
  }

  try {
    const contact = await prisma.contact.create({
      data: {
        firstName: firstName.trim(),
        lastName:  lastName.trim(),
        email:     email?.trim()   || null,
        phone:     phone?.trim()   || null,
        address:   address?.trim() || null,
        company:   company?.trim() || null,
        notes:     notes?.trim()   || null,
      },
    });
    res.status(201).json(contact);
  } catch (error) {
    handleError(res, error, "Failed to create contact.");
  }
};



//  update contact
export const updateContact = async (req, res) => {
  const id = parseInt(req.params.id);
  const { firstName, lastName, email, phone, address, company, notes } =
    req.body;

  if (!firstName?.trim() || !lastName?.trim()) {
    return res
      .status(400)
      .json({ error: "First name and last name are required." });
  }

  try {
    const contact = await prisma.contact.update({
      where: { id },
      data: {
        firstName: firstName.trim(),
        lastName:  lastName.trim(),
        email:     email?.trim()   || null,
        phone:     phone?.trim()   || null,
        address:   address?.trim() || null,
        company:   company?.trim() || null,
        notes:     notes?.trim()   || null,
      },
    });
    res.json(contact);
  } catch (error) {
    if (error.code === "P2025")
      return res.status(404).json({ error: "Contact not found." });
    handleError(res, error, "Failed to update contact.");
  }
};



//  delete contact 
export const deleteContact = async (req, res) => {
  const id = parseInt(req.params.id);
  try {
    await prisma.contact.delete({ where: { id } });
    res.json({ message: "Contact deleted successfully." });
  } catch (error) {
    if (error.code === "P2025")
      return res.status(404).json({ error: "Contact not found." });
    handleError(res, error, "Failed to delete contact.");
  }
};


