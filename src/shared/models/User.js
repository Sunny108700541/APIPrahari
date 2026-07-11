import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import config from '../config/index.js';
import SecurityUtils from '../utils/SecurityUtils.js';


const userSchema= new mongoose.Schema({

    username:{
        type:String,
        required:true,
        unique:true,
        trim:true,
        minlength:3,
        validate:{
            validator:function(username){
                return /^[a-zA-Z0-9]+$/.test(username);
            },
            message:'please enter valid username'
        }
    },
    email:{
        type:String,
        required:true,
        unique:true,
        trim:true,
        lowercase:true,
        validate:{
            validator:function(email){
                return /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(email);
            },
            message:'please enter valid email'
    }
    },

    password:{
        type :String,
        required:true,
        minlength:6,
        validate:{
            validator:function(password){
                if(this.isModified('password') && password && !password.startsWith('$2b$')){
                    const validation=SecurityUtils.validatePassword(password);
                    if(!validation.success){
                        throw new Error(validation.errors.join(', '));
                    }
                    return validation.success;
                }
                return true;
            }
        },
        message: function(props){
            if(props.value && props.value.startsWith('$2b$')){
                const validation=SecurityUtils.validatePassword(props.value);
                return validation.errors.join(', '); 
            }
            return "password validation failed";

        },


    },

    role:{
        type:String,
        enum:['super_admin','client_admin','client_viewer'],
        default:'client_viewer'
    },
    clientId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Client',
        required:function(){
            return this.role !== 'super_admin';
        }
    },
    isActive:{
        type:Boolean,
        default:true
    },

    permissions:{
        canCreateApiKeys:{
            type:Boolean,
            default:false   
        },
        canManageUsers:{
            type:Boolean,
            default:false
        },
        canViewAnalytics:{
            type:Boolean,
            default:false
        },
        canExportData:{
            type:Boolean,
            default:false
        }
    }
}, {
    timestamps:true,
    collection:'users'
})

userSchema.pre('save',async function(next){
    if(!this.isModified('password')){
        next();
    }
    try{
        const salt=await bcrypt.genSalt(10);
        this.password=await bcrypt.hash(this.password,salt);
        next();
    }catch(error){
        next(error);
    }
});

userSchema.index({clientId:1, isActive:1});
userSchema.index({role:1});

const User=mongoose.model('User',userSchema);
export default User;