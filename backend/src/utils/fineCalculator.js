const IssuedBook = require('../models/IssuedBook');
const Fine = require('../models/Fine');

const calculateDailyFines = async () => {
  const finePerDay = parseInt(process.env.FINE_PER_DAY) || 5;
  const now = new Date();

  // Find all overdue issued books
  const overdueIssues = await IssuedBook.find({
    status: { $in: ['issued', 'overdue'] },
    dueDate: { $lt: now },
  });

  let created = 0;
  let updated = 0;

  for (const issue of overdueIssues) {
    // Mark as overdue
    if (issue.status !== 'overdue') {
      issue.status = 'overdue';
      await issue.save();
    }

    const daysOverdue = Math.ceil((now - issue.dueDate) / (1000 * 60 * 60 * 24));
    const amount = daysOverdue * finePerDay;

    // Update existing fine or create new one
    const existingFine = await Fine.findOne({ issuedBook: issue._id });
    if (existingFine) {
      if (!existingFine.paid) {
        existingFine.amount = amount;
        existingFine.daysOverdue = daysOverdue;
        await existingFine.save();
        updated++;
      }
    } else {
      await Fine.create({
        student: issue.student,
        issuedBook: issue._id,
        amount,
        daysOverdue,
        reason: `Overdue by ${daysOverdue} day(s)`,
      });
      created++;
    }
  }

  return { processed: overdueIssues.length, created, updated };
};

module.exports = { calculateDailyFines };
