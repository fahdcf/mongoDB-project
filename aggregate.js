var start = new Date();
var result = db.getSiblingDB("usersdb").users.aggregate([
  { $match: { userId: { $gte: 5000000 } } },
  { $sort: { userId: -1 } },
  { $limit: 100000 },
  { $group: { _id: null, avgAge: { $avg: "$age" }, maxAge: { $max: "$age" }, minAge: { $min: "$age" } } }
]).toArray();
var end = new Date();
printjson(result);
print("Execution time (ms):", end - start);
