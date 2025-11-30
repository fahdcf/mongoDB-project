const fs = require("fs");

// Realistic data sources
const firstNames = [
  "John", "Emma", "Liam", "Noah", "Olivia", "Amina", "Sophia",
  "Lucas", "Mia", "Youssef", "Fatima", "Adam", "Ava", "Zahra"
];

const lastNames = [
  "Smith", "Johnson", "Brown", "Williams", "Garcia",
  "Hassan", "Benali", "Martin", "Lopez", "Taylor", "Anderson"
];

const cities = [
  "New York", "Paris", "Casablanca", "Tokyo", "Dubai",
  "London", "Madrid", "Toronto", "Berlin", "Rome"
];

const countries = [
  "USA", "France", "Morocco", "Japan", "UAE",
  "UK", "Spain", "Canada", "Germany", "Italy"
];

const jobs = [
  "Software Engineer", "Designer", "Teacher", "Nurse",
  "Driver", "Manager", "Accountant", "Chef", "Developer",
  "Data Analyst", "Doctor", "Lawyer"
];

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function randomPhone() {
  return "+1" + Math.floor(100000000 + Math.random() * 900000000);
}

function generateUser(id) {
  const first = randomItem(firstNames);
  const last = randomItem(lastNames);
  const city = randomItem(cities);
  const country = randomItem(countries);
  const job = randomItem(jobs);

  return {
    userId: id,
    name: `${first} ${last}`,
    email: `${first.toLowerCase()}.${last.toLowerCase()}${id}@example.com`,
    phone: randomPhone(),

    age: Math.floor(Math.random() * 60) + 18,
    gender: Math.random() > 0.5 ? "male" : "female",

    address: {
      city,
      country
    },

    jobTitle: job,

    createdAt: randomDate(new Date(2015, 0, 1), new Date()),
    lastLogin: randomDate(new Date(2023, 0, 1), new Date()),

    isActive: Math.random() > 0.2,
    isVerified: Math.random() > 0.7
  };
}

// STREAM WRITE
const file = fs.createWriteStream("users.json");
file.write("[\n");

// Target total for large run (10 million)
const TOTAL = 10_000_000;

async function run() {
  console.log(`Generating ${TOTAL.toLocaleString()} users into users.json ...`);

  for (let i = 1; i <= TOTAL; i++) {
    const user = generateUser(i);
    const json = JSON.stringify(user);

    // Add comma/newline between items, last item gets just newline
    const chunk = (i === TOTAL) ? (json + "\n") : (json + ",\n");

    // Respect backpressure from the stream
    if (!file.write(chunk)) {
      await new Promise((resolve) => file.once('drain', resolve));
    }

    // Show progress every 100,000 users to reduce logging overhead
    if (i % 100000 === 0) {
      console.log(`Progress: ${i.toLocaleString()} users generated...`);
    }
  }

  file.write("]");
  file.end();

  // Wait for the underlying stream to finish flushing
  await new Promise((resolve) => file.on('finish', resolve));

  console.log("✔ DONE — users.json generated successfully!");
}

run();
