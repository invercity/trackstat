import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
import { AGE_CATEGORIES } from '../common/age-category';

export const DISCIPLINE_TYPES = ['time', 'distance', 'points'] as const;
export const RESULT_STATUSES = ['OK', 'DNS', 'DNF', 'DQ', 'NM'] as const;
const catEnum = { type: [{ type: String, enum: AGE_CATEGORIES }], default: [] };

/** Athletics discipline (100m, 400m, high jump, ...) */
@Schema({ timestamps: true })
export class Discipline {
  @Prop({ required: true, unique: true, trim: true }) name: string;
  @Prop({ required: true, trim: true }) nameEn: string;
  /** time — lower is better (sec), distance — higher is better (m), points — higher is better (pts) */
  @Prop({ required: true, enum: DISCIPLINE_TYPES }) type: string;
  @Prop({ default: 'sprint' }) group: string;
  /** Empty = available for all age categories */
  @Prop(catEnum) allowedCategories: string[];
}
export const DisciplineSchema = SchemaFactory.createForClass(Discipline);

/** Season: year + indoor flag. Example: "2025 (i)", "2026" */
@Schema({ timestamps: true })
export class Season {
  @Prop({ required: true, min: 1900, max: 2100 }) year: number;
  @Prop({ default: false }) indoor: boolean;
  @Prop() label: string;
}
export const SeasonSchema = SchemaFactory.createForClass(Season);
SeasonSchema.index({ year: 1, indoor: 1 }, { unique: true });
SeasonSchema.pre('validate', function () {
  this.label = `${this.year}${this.indoor ? ' (i)' : ''}`;
});

/** Sports school (DYuSSh, SDYuShOR, ShVSM, club, etc.) */
@Schema({ timestamps: true })
export class School {
  @Prop({ required: true, unique: true, trim: true }) name: string;
  @Prop({ trim: true }) shortName?: string;
  @Prop({ trim: true }) city?: string;
  @Prop({ trim: true }) region?: string;
  @Prop() notes?: string;
}
export const SchoolSchema = SchemaFactory.createForClass(School);

@Schema({ timestamps: true })
export class Athlete {
  @Prop({ required: true, trim: true }) lastName: string;
  @Prop({ required: true, trim: true }) firstName: string;
  @Prop({ trim: true }) middleName?: string;
  @Prop({ required: true }) birthDate: Date;
  @Prop({ required: true, enum: ['M', 'F'] }) gender: string;
  @Prop({ type: [String], default: [] }) coaches: string[];
  @Prop() club?: string;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'School', required: false }) school?: Types.ObjectId;
  @Prop() region?: string;
  @Prop() notes?: string;
}
export const AthleteSchema = SchemaFactory.createForClass(Athlete);
AthleteSchema.index({ lastName: 1, firstName: 1 });

export const COMPETITION_LEVELS = [
  'city',          // City competitions / city championship
  'regional',      // Regional championship / oblast competitions
  'national',      // Ukrainian championship / national competitions
  'international', // International competitions
  'obl',           // Regional championship / oblast competitions (legacy)
  'ukraine',       // Ukrainian championship (legacy)
  'team_ukraine',  // Team Ukrainian championship (legacy)
  'cup_ukraine',   // Ukrainian Cup (legacy)
  'europe',        // European championship (legacy)
  'world',         // World championship (legacy)
  'olympic',       // Olympic Games (legacy)
  'youth_olympic', // Youth Olympic Games (legacy)
  'universiade',   // World Universiade (legacy)
  'euro_youth',    // European Youth Games (legacy)
  'other',         // Other competitions
] as const;

@Schema({ timestamps: true })
export class Competition {
  @Prop({ required: true, trim: true }) name: string;
  @Prop({ required: true }) date: Date;
  @Prop() endDate?: Date;
  @Prop({ required: true, trim: true }) location: string;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Season', required: true }) season: Types.ObjectId;
  /** Empty = no restrictions */
  @Prop(catEnum) ageCategories: string[];
  @Prop({ type: [{ type: MongooseSchema.Types.ObjectId, ref: 'Discipline' }], default: [] }) disciplines: Types.ObjectId[];
  /** Competition level for ranking points calculation */
  @Prop({ default: 'obl', enum: COMPETITION_LEVELS }) level: string;
}
export const CompetitionSchema = SchemaFactory.createForClass(Competition);

@Schema({ timestamps: true })
export class Result {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Competition', required: true }) competition: Types.ObjectId;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Athlete', required: false }) athlete?: Types.ObjectId;
  @Prop() teamName?: string;
  @Prop({ type: [String], default: [] }) relayMembers?: string[];
  @Prop({ type: [{ type: MongooseSchema.Types.ObjectId, ref: 'Athlete' }], default: [] }) relayAthletes?: Types.ObjectId[];
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Discipline', required: true }) discipline: Types.ObjectId;
  /** Denormalized from competition for fast queries/statistics */
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Season', required: true }) season: Types.ObjectId;
  @Prop({ required: true }) date: Date;
  @Prop({ enum: RESULT_STATUSES, default: 'OK' }) status: string;
  /** sec / m / pts — depending on discipline.type */
  @Prop() value?: number;
  /** Timing type for track events: manual (0.1s precision) | electronic (0.01s precision) */
  @Prop({ enum: ['manual', 'electronic'], required: false }) timing?: 'manual' | 'electronic';
  /** Original raw mark string (e.g. '11,4', '12,0', 'Ф-11,4') */
  @Prop() rawMark?: string;
  @Prop() wind?: number;
  @Prop() place?: number;
  @Prop() round?: string;
  /** Athlete's age category at the time of competition (captured on save) */
  @Prop({ enum: AGE_CATEGORIES, required: false }) ageCategory?: string;
  @Prop() rank?: string;
  @Prop() waScore?: number;
  @Prop() teamPoints?: number;
  @Prop() notes?: string;
}
export const ResultSchema = SchemaFactory.createForClass(Result);
ResultSchema.index({ athlete: 1, discipline: 1 });
ResultSchema.index({ competition: 1 });
ResultSchema.index({ athlete: 1, competition: 1, discipline: 1, round: 1 });

export type DisciplineDoc = HydratedDocument<Discipline>;
