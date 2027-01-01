export type Preferences = {goal:'consistency'|'mobility'|'light';minutes:3|5|10|15;modality:'seated'|'standing'|'walking';energy:'low'|'usual';outdoor:boolean;equipment:string[];reducedMotion?:boolean};
export const defaultPreferences:Preferences={goal:'consistency',minutes:3,modality:'seated',energy:'usual',outdoor:false,equipment:[],reducedMotion:false};
export type GuestRow={id:string;nickname:string;avatar:string;demo:number;created_at:string};
export type CrewRow={id:string;name:string;timezone:string;owner_id:string;demo:number;archived:number;created_at:string};
export type CompletionInput={eventId:string;crewId:string;kind:'self-report'|'guided'|'rest';seconds:number;activity?:string;workoutId?:string;branchId?:string};
export type WorkoutRow={id:string;guest_id:string;crew_id:string;plan_id:string;status:string;block_index:number;block_elapsed:number;active_seconds:number;segment_started_at:number|null;started_at:string;updated_at:string};
export type CrewNoteInput={kind:'message'|'reminder';body:string;remindOn?:string};
