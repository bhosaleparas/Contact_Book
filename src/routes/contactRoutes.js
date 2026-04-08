import { Router } from "express";
import {getAllContacts, getContactById, searchContacts, createContact, updateContact, deleteContact,
} from "../controllers/contactController.js";

const router = Router();


router.get("/search", searchContacts);


// enpoints
router.get("/",        getAllContacts);
router.get("/:id",     getContactById);
router.post("/",       createContact);
router.put("/:id",     updateContact);
router.delete("/:id",  deleteContact);

export default router;
