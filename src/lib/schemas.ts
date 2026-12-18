import { z } from "zod";
import { isValidAuthDomain } from "@/config/admin";
import blocksData from "@/data/blocks.json";
import caterersData from "@/data/caterers.json";
import messTypesData from "@/data/messTypes.json";

const allowedBlocks = new Set(blocksData.map((b) => b.label));
const allowedCaterers = new Set(caterersData.map((c) => c.label));
const allowedMessTypes = new Set(messTypesData.map((m) => m.label));

export const registrationSchema = z.object({
  firebaseUid: z.string().min(1, "User ID is required").max(128, "Invalid user ID"),
  emailId: z.string().email("Must be a valid email").refine(
    (val) => isValidAuthDomain(val),
    "Must be a valid @vitstudent.ac.in email address"
  ),
  fullName: z.string().trim().min(2, "Name is too short").max(100, "Name is too long"),
  mobileNumber: z.string().regex(/^\d{10}$/, "Mobile number must be exactly 10 digits"),
  gender: z.enum(["Male", "Female"], {
    message: "Please select Male or Female",
  }),
  hostelBlock: z.string().refine((val) => allowedBlocks.has(val), "Please select a valid hostel block"),
  roomNumber: z.string().regex(/^\d{3,4}$/, "Enter a valid room number").refine(
    (val) => {
      const n = parseInt(val, 10);
      return !isNaN(n) && n >= 100 && n <= 1800;
    },
    "Enter a valid room number"
  ),
  messCaterer: z.string().refine((val) => allowedCaterers.has(val), "Please select a valid mess caterer"),
  messType: z.string().refine((val) => allowedMessTypes.has(val), "Please select a valid mess type"),
  consentAgreed: z.boolean().refine(val => val === true, "You must agree to the rules"),
});
