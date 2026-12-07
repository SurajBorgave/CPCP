/**
 * JEE Cutoff Schema — collection: JEE_cutoffs
 * Source: All India Seats (JEE Main)
 */
const mongoose = require('mongoose');

const jeeRecordSchema = new mongoose.Schema(
  {
    academic_year:   String,  // e.g. "2023-24"
    round:           String,  // "I" | "II" | "III" | "IV"
    seat_category:   String,  // e.g. "AI"
    sr_no:           String,
    all_india_merit: Number,
    percentile:      Number,
    choice_code:     String,
    college_code:    String,
    college_name:    String,
    course_name:     String,
    exam:            String,  // "JEE(Main)"
    seat_type:       String,
  },
  { _id: false }
);

const jeeCutoffSchema = new mongoose.Schema({
  source_file:   String,
  document_type: String,
  academic_year: String,
  round:         String,
  total_records: Number,
  records:       [jeeRecordSchema],
});

// NOTE: This model is registered on jeeConn (not the default connection).
// Use jeeConn.model(...) in controllers, not mongoose.model(...)
module.exports = { jeeRecordSchema, jeeCutoffSchema };
