import mongoose from 'mongoose';

const apiKeySchema=new mongoose.Schema({

    keyId:{
        type:String,
        required:true,
        unique:true,
        index:true,
    },
    keyValue:{
        type:String,
        required:true,
        unique:true,
        index:true,
    },
    clientId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Client",
        required:true,
    },
    description:{
        type:String,
        maxlength:200,
         default:"",
    },
    environment:{
        type:String,
        enum:['production','staging','development'],
        default:'production'
    },
    isActive:{
        type:Boolean,
        default:true
    },
    permissions:{
        caningest:{
            type:Boolean,
            default:false
        },
        canReadAnalytics:{
            type:Boolean,
            default:false
        },
        allowServices:[{
            type:String,
            trim:true,
        }],
    },
    security:{
        allowedIPs:[{
            type:String,
            validate:{
                validator:function(v){
                    return /^(\d{1,3}\.)\d{1,3}(\/\d{1,2}?)$/.test(v) || v=='0.0.0.0/0';
                },
                message:'invalid IP address Format'
            }
        }],
        allowOrigins:[{
            type:String,
            validate:{
                validator:function(v){
                    return /^(https?:\/\/)?([\w-]+(\.[\w-]+)+)(:\d+)?(\/.*)?$/.test(v) || v=='*';
                },
                message:'invalid URL Format'
            }
        }],
        lastRotatedAt:{
            type:Date,
            default:Date.now,
        },
        rotationWarningDays:{
            type:Number,
            default:30,
           
        },
        expiresAt:{
            type:Date,
            default: ()=>{
                const days=parseInt(process.env.API_KEY_EXPIRATION_DAYS) || 90;
                return new Date(Date.now() + days*24*60*60*1000);
            },
            index:true,

        },
        metadata:{

            createdBy:{
                type:mongoose.Schema.Types.ObjectId,
                ref:'User',
            },
            purpose:{
                type:String,
                trim:true,
                maxlength:200,
            },
            tags:[{
                type:String,
                trim:true,
                maxlength:50,
            }]
        }
    }
})

apiKeySchema.index({clientId:1,isActive:1});
apiKeySchema.index({keyValue:1,isActive:1});
apiKeySchema.index({expiresAt:1},{expireAfterSeconds:0  });
apiKeySchema.index({environment:1,clientId:1});

const ApiKey=mongoose.model('ApiKey',apiKeySchema);
export default ApiKey;