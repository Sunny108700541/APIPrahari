class SecurityUtils {


    static PASSWORD_REQUIREMENTS = {
        minlength:parseInt(process.env.PASSWORD_MINLENGTH) || 6,
        requireUppercase: process.env.PASSWORD_REQUIRE_UPPERCASE === 'true',
        requireLowercase: process.env.PASSWORD_REQUIRE_LOWERCASE === 'true',
        requireNumbers: process.env.PASSWORD_REQUIRE_NUMBERS === 'true',
        requireSpecialChars: process.env.PASSWORD_REQUIRE_SPECIAL_CHARS === 'true',
    }

    static validatePassword(password){
        const errors=[];
        const requirements=this.PASSWORD_REQUIREMENTS;
        if(!password){
            return {
                success:false,
                errors:["Password is required"]
            }     
            
        }
        if(password.length<requirements.minlength){
            errors.push(`password must be at least ${requirements.minlength} characters long`);
        }
        if(requirements.requireUppercase && !/[A-Z]/.test(password)){
            errors.push("password must contain at least one uppercase letter");
        }
        if(requirements.requireLowercase && !/[a-z]/.test(password)){
            errors.push("password must contain at least one lowercase letter");
        }
        if(requirements.requireNumbers && !/[0-9]/.test(password)){
            errors.push("password must contain at least one number");
        }
        if(requirements.requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(password)){
            errors.push("password must contain at least one special character");
        }

        const weakPassword=[
            'password','123456','qwerty','letmein','12345678','abc123','111111','1234567890','1234567','password1','admin123','welcome','monkey','login','abc123456','starwars','123123','dragon','passw0rd','master','hello','freedom','whatever','qazwsx','trustno1'
        ]
        if(weakPassword.includes(password.toLowerCase())){
            errors.push("password is too common and easily guessable");
        }

        return{
            success:errors.length===0,
            errors:errors
           
        }
    }
}

export default SecurityUtils;

