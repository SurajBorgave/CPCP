/**
 * CET Cutoff Schema — collection: CET_cutoffs
 * Source: Maharashtra & Minority Seats (MHT-CET)
 */
const mongoose = require('mongoose');

const cetRecordSchema = new mongoose.Schema(
  {
    academic_year:  String,   // e.g. "2024-25"
    round:          String,   // "I" | "II" | "III" | "IV"
    seat_category:  String,   // e.g. "GOPENS", "GSCS", "GOBCS", "GSTS" ...
    seat_type:      String,   // same value as seat_category in most rows
    seat_level:     String,   // "State Level" | "Home University" | "Other Than Home University"
    sr_no:          String,
    merit_rank:     Number,
    percentile:     Number,
    choice_code:    String,
    college_code:   String,   // numeric string e.g. "01002"
    college_name:   String,
    course_name:    String,
    college_status: String,
    home_university:String,
    stage:          String,
    exam:           String,   // "MHT-CET"
    source_page:    Number,
  },
  { _id: false }
);

const cetCutoffSchema = new mongoose.Schema({
  source_file:    String,
  document_type:  String,
  academic_year:  String,
  round:          String,
  total_records:  Number,
  records:        [cetRecordSchema],
});

module.exports = mongoose.model('CetCutoff', cetCutoffSchema, 'CET_cutoffs');
