require("dotenv").config();
const mongoose = require("mongoose");
const Doctor = require("./models/Doctor");

const DOCTORS = [
  { name: "Dr. Aisha Patel",  specialization: "General Physician", consultationFee: 500,  isAvailable: true  },
  { name: "Dr. Rohan Mehta",  specialization: "Cardiologist",       consultationFee: 800,  isAvailable: true  },
  { name: "Dr. Sunita Rao",   specialization: "Dermatologist",      consultationFee: 600,  isAvailable: false },
  { name: "Dr. Vikram Nair",  specialization: "Orthopedic",         consultationFee: 700,  isAvailable: true  },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
  console.log("Connected to MongoDB");

  for (const doc of DOCTORS) {
    const exists = await Doctor.findOne({ name: doc.name });
    if (exists) {
      console.log(`SKIP  ${doc.name} (already exists)`);
    } else {
      await Doctor.create(doc);
      console.log(`SEEDED ${doc.name}`);
    }
  }

  await mongoose.disconnect();
  console.log("Seeding complete");
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
