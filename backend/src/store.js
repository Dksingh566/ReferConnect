import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';

const { Schema } = mongoose;
const ref = name => ({ type: Schema.Types.ObjectId, ref:name });
const fields = {
  User:{name:String,email:String,role:String,verified:{type:Boolean,default:false},active:{type:Boolean,default:true}},
  Profile:{user:ref('User'),headline:String,location:String,company:String,designation:String,experience:String,skills:[String],education:String,projects:String,bio:String,resumeData:String,resumeName:String},
  Job:{title:String,company:String,location:String,skills:[String],level:String,type:String,description:String,owner:ref('User'),active:{type:Boolean,default:true}},
  Referral:{job:ref('Job'),seeker:ref('User'),employee:ref('User'),offer:ref('Offer'),message:String,status:String,
    candidate:{fullName:String,email:String,location:String,education:String,skills:[String],experience:String,resumeName:String,resumeData:String},
    posting:{title:String,company:String,location:String,type:String,level:String,skills:[String],description:String}},
  Offer:{job:ref('Job'),employee:ref('User'),message:String},
  Notification:{user:ref('User'),text:String,read:{type:Boolean,default:false}},
  SavedJob:{user:ref('User'),job:ref('Job')},
  Report:{user:ref('User'),job:ref('Job'),reason:String,status:String},
  Contact:{name:String,message:String}
};
const models = Object.fromEntries(Object.entries(fields).map(([name, definition]) => [
  name, mongoose.model(name,new Schema(definition,{timestamps:true}))
]));
export function makeStore(persistent=false) {
  const memory = Object.fromEntries(Object.keys(fields).map(key=>[key,[]]));
  return {
    async all(name) { return persistent ? models[name].find().lean() : structuredClone(memory[name]); },
    async create(name,data) {
      if(persistent) return (await models[name].create(data)).toObject();
      const row={...data,_id:randomUUID(),createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
      memory[name].push(row); return structuredClone(row);
    },
    async update(name,id,data) {
      if(persistent) return models[name].findByIdAndUpdate(id,data,{new:true}).lean();
      const row=memory[name].find(item=>String(item._id)===String(id));
      if(!row) return null;
      Object.assign(row,data,{updatedAt:new Date().toISOString()}); return structuredClone(row);
    },
    async remove(name,id) {
      if(persistent) return models[name].findByIdAndDelete(id).lean();
      const index=memory[name].findIndex(item=>String(item._id)===String(id));
      return index<0 ? null : memory[name].splice(index,1)[0];
    }
  };
}
export async function connectDatabase(uri) { await mongoose.connect(uri); }
export async function disconnectDatabase() { await mongoose.disconnect(); }

