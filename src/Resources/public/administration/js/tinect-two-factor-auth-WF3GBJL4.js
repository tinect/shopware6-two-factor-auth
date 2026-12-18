(()=>{var j=Object.defineProperty;var r=(i,t,e)=>()=>{if(e)throw e[0];try{return i&&(t=i(i=0)),t}catch(n){throw e=[n],n}};var s=(i,t)=>{for(var e in t)j(i,e,{get:t[e],enumerable:!0})};var f,w=r(()=>{f=`{% block rl_user_otp_user_card %}
    <mt-card
        :title="$tc('tinect-2fa.settings.user-detail.title')"
        :is-loading="isLoading || isLoading2Fa"
    >
        <mt-banner
            v-if="oneTimePasswordError.length > 0 && !generatedSecretUrl"
            variant="critical"
            :title="$tc('tinect-2fa.settings.user-detail.generating.error-title')"
            :showIcon="true"
        >
            {{ oneTimePasswordError }}
        </mt-banner>
        <div v-if="enabled">
            <mt-banner
                variant="positive"
                :title="$tc('tinect-2fa.settings.user-detail.enabled.title')"
                :showIcon="true"
                :closable="false"
            >
                {{ $tc('tinect-2fa.settings.user-detail.enabled.description') }}
            </mt-banner>
            <mt-button
                variant="critical"
                class="tinect-user-otp__action"
                @click="disable2FA"
            >
                {{ $tc('tinect-2fa.settings.user-detail.enabled.disable') }}
            </mt-button>
        </div>
        <div v-else-if="!generatedSecretUrl">
            <mt-banner
                variant="attention"
                :title="$tc('tinect-2fa.settings.user-detail.not-enabled.title')"
                :showIcon="true"
                :closable="false"
            >
                {{ $tc('tinect-2fa.settings.user-detail.not-enabled.description') }}
            </mt-banner>
            <mt-button
                variant="primary"
                class="tinect-user-otp__action"
                @click="generateSecret"
            >
                {{ $tc('tinect-2fa.settings.user-detail.not-enabled.get-started') }}
            </mt-button>
        </div>
        <div v-else-if="generatedSecretUrl">
            <sw-container columns="1fr 1fr">
                <div class="tinect-2fa-qr-code">
                    <img
                        class="tinect-2fa-qr-code--image"
                        :src="generatedSecretUrl"
                        :alt="generatedSecret"
                    />
                    <span class="tinect-2fa-qr-code--secret">{{ generatedSecret }}</span>
                </div>
                <div>
                    <b>
                        {{ $tc('tinect-2fa.settings.user-detail.generating.scan-code') }}
                    </b>
                    <br/>
                    <br/>
                    {{ $tc('tinect-2fa.settings.user-detail.generating.description') }}
                    <br/>
                    <br/>
                    <mt-banner
                        variant="critical"
                        :title="$tc('tinect-2fa.settings.user-detail.generating.error-title')"
                        :showIcon="true"
                        v-if="oneTimePasswordError.length > 0"
                    >
                        {{ oneTimePasswordError }}
                    </mt-banner>
                    <mt-text-field
                        :label="$tc('tinect-2fa.one-time-password')"
                        :isInvalid="oneTimePasswordError.length > 0"
                        v-model="oneTimePassword"
                        autocomplete="one-time-code"
                        inputmode="numeric"
                    />
                    <mt-button
                        variant="primary"
                        @click="validateAndSaveOneTimePassword"
                    >
                        {{ $tc('tinect-2fa.settings.user-detail.generating.validate-save') }}
                    </mt-button>
                </div>
            </sw-container>
        </div>
    
        <sw-verify-user-modal
            v-if="pendingAction"
            @verified="onVerified"
            @close="onCloseVerifyModal"
        />
    </mt-card>
{% endblock %}
`});var v=r(()=>{});var b={};s(b,{default:()=>Z});var Z,k=r(()=>{w();v();Z={template:f,inject:["tinect2faService"],props:{user:{type:Object,required:!0},isLoading:{type:Boolean,required:!1,default:!1}},data(){return{isLoading2Fa:!1,enabled:!1,generatedSecret:null,generatedSecretUrl:null,oneTimePassword:"",oneTimePasswordError:"",pendingAction:null}},watch:{"user.id":{immediate:!0,handler(){this.loadStatus()}}},methods:{loadStatus(){this.enabled=!1,this.generatedSecret=null,this.generatedSecretUrl=null,this.user?.id&&(this.isLoading2Fa=!0,this.tinect2faService.getUserStatus(this.user.id).then(i=>{this.enabled=i.enabled===!0}).finally(()=>{this.isLoading2Fa=!1}))},generateSecret(){this.isLoading2Fa=!0,this.tinect2faService.getSecret(this.user.username).then(i=>{this.generatedSecret=i.secret,this.generatedSecretUrl=i.qrUrl}).finally(()=>{this.isLoading2Fa=!1})},validateAndSaveOneTimePassword(){this.oneTimePasswordError="",this.pendingAction="save"},disable2FA(){this.pendingAction="remove"},onVerified(){let i=this.pendingAction;this.pendingAction=null,this.isLoading2Fa=!0,(i==="save"?this.tinect2faService.saveUserSecret(this.user.id,this.generatedSecret,this.oneTimePassword):this.tinect2faService.removeUserSecret(this.user.id)).then(()=>{this.enabled=i==="save",this.generatedSecret=null,this.generatedSecretUrl=null,this.oneTimePassword=""}).catch(e=>{this.oneTimePasswordError=e?.response?.data?.error??e?.response?.data?.errors?.[0]?.detail??e.message}).finally(()=>{this.isLoading2Fa=!1})},onCloseVerifyModal(){this.pendingAction=null}}}});var A,S=r(()=>{A=`{% block sw_login_login %}
    <div v-if="!showOtpForm">
        {% parent %}
    </div>

    <form
        v-else
        class="sw-login-login sw-login-login-otp"
        @submit.prevent="loginUserWithPasswordAndOtp"
    >
        <div class="sw-login__heading">
            <h1 class="sw-login__content-headline">
                {{ $tc('sw-login.index.headlineForm') }}
            </h1>
        </div>

        <mt-text-field
            v-model="otp"
            v-autofocus
            name="tinect-2fa-otp"
            :label="$tc('tinect-2fa.one-time-password')"
            autocomplete="one-time-code"
            inputmode="numeric"
            required
        />

        <div class="sw-login__submit">
            <mt-button
                :disabled="otp.length !== 6 || password.length <= 0 || username.length <= 0"
                class="sw-login__login-action"
                variant="primary"
                size="default"
                :block="true"
                type="submit"
            >
                {{ $tc('sw-login.index.buttonLogin') }}
            </mt-button>
        </div>
    </form>
{% endblock %}
`});var y={};s(y,{default:()=>G});var I,D,G,F=r(()=>{S();({Context:I,Application:D}=Shopware),G={template:A,emits:["is-loading","is-not-loading"],data(){return{rememberOtpPassword:"",showOtpForm:!1,otp:""}},methods:{loginUserWithPasswordAndOtp(){return this.$emit("is-loading"),this.loginWithOtp(this.username,this.password,this.otp).then(()=>{this.handleLoginSuccess(),this.$emit("is-not-loading")}).catch(i=>{this.password="",this.otp="",this.showOtpForm=!1,this.handleLoginError(i),this.$emit("is-not-loading")})},loginWithOtp(i,t,e){return D.getContainer("init").httpClient.post("/oauth/token",{grant_type:"password",client_id:"administration",scopes:"write",username:i,password:t,tinect_2fa_otp:e},{baseURL:I.api.apiPath}).then(n=>{let d=this.loginService.setBearerAuthentication({access:n.data.access_token,refresh:n.data.refresh_token,expiry:n.data.expires_in});return window.localStorage.setItem("redirectFromLogin","true"),d})},loginUserWithPassword(){this.rememberOtpPassword=this.password,this.$super("loginUserWithPassword")},handleLoginError(i){if(i?.response?.data?.errors?.[0]?.detail!=="request-otp"){this.$super("handleLoginError",i);return}this.password=this.rememberOtpPassword,this.showOtpForm=!0}}}});var z,_=r(()=>{z=`{% block sw_profile_index_general_password %}
    <tinect-user-otp
        v-if="showPasswordChangeCard && user"
        :user="user"
        :isLoading="isUserLoading"
    ></tinect-user-otp>

    {% parent() %}
{% endblock %}
`});var P={};s(P,{default:()=>K});var K,U=r(()=>{_();K={template:z}});var C,L=r(()=>{C=`{% block sw_setting_user_detail_card_integrations %}
    <tinect-user-otp
        v-if="user && !user._isNew"
        :user="user"
        :isLoading="isLoading"
    ></tinect-user-otp>

    {% parent() %}
{% endblock %}
`});var T={};s(T,{default:()=>N});var N,x=r(()=>{L();N={template:C}});var u={"tinect-2fa":{settings:{"user-detail":{title:"Two factor authentication",enabled:{title:"Two factor authentication is enabled",description:"Congrats! You're secure! To disable 2FA for your account, click the button below.",disable:"Disable 2FA"},"not-enabled":{title:"Two factor authentication is not enabled",description:"Two factor authentication is not enabled for your account. Click the button below to set it up.","get-started":"Click here to get started"},generating:{"scan-code":"Scan the code on the left with your 2FA app.",description:"Fill in your One Time Password and click 'Validate & enable' to check the code and enable 2FA for your admin account.","error-title":"Something went wrong","validate-save":"Validate & save"}}},"one-time-password":"One-time password"}};var p={"tinect-2fa":{settings:{"user-detail":{title:"Zwei-Faktor-Authentifizierung",enabled:{title:"Zwei-Faktor-Authentifizierung ist aktiv",description:"Gl\xFCckwunsch, dein Account ist sicher! Um 2FA zu deaktivieren klicke auf den nachstehenden Button.",disable:"2FA deaktivieren"},"not-enabled":{title:"Zwei-Faktor-Authentifizierung ist inaktiv",description:"Zwei-Faktor-Authentifizierung ist inaktiv! Zum Aktivieren klicke auf den nachstehenden Button.","get-started":"2FA aktivieren"},generating:{"scan-code":"Scanne den Code in deiner 2FA-App.",description:"Trage dein Einmal-Passwort ein und klicke auf Validieren & Speichern um 2FA f\xFCr deinen Account zu aktivieren.","error-title":"Es ist ein Fehler aufgetreten","validate-save":"Validieren & Speichern"}}},"one-time-password":"Einmal-Passwort"}};var h={"tinect-2fa":{settings:{"user-detail":{title:"Authentification \xE0 deux facteurs (2FA)",enabled:{title:"L'authentification \xE0 deux facteurs est activ\xE9e",description:"F\xE9licitations! Vous \xEAtes en s\xE9curit\xE9! Pour d\xE9sactiver 2FA pour votre compte, cliquez sur le bouton ci-dessous.",disable:"D\xE9sactiver 2FA"},"not-enabled":{title:"L'authentification \xE0 deux facteurs n'est pas activ\xE9e",description:"L'authentification \xE0 deux facteurs n'est pas activ\xE9e pour votre compte. Cliquez sur le bouton ci-dessous pour le configurer.","get-started":"Cliquez ici pour commencer"},generating:{"scan-code":"Scannez le code \xE0 gauche avec votre application 2FA.",description:"Entrez votre mot de passe \xE0 usage unique (OTP) et cliquez sur 'Valider & activer' pour v\xE9rifier le code et activer 2FA pour votre compte administrateur.","error-title":"Un probl\xE8me est survenu","validate-save":"Valider & sauvegarder"}}},"one-time-password":"Mot de passe \xE0 usage unique"}};var g={"tinect-2fa":{settings:{"user-detail":{title:"Twee-factorauthenticatie",enabled:{title:"Twee-factorauthenticatie is ingeschakeld",description:"Proficiat! Je account is veilig! Klik op onderstaande knop om 2FA uit te zetten.",disable:"Zet 2FA uit"},"not-enabled":{title:"Twee-factorauthenticatie is uitgeschakeld",description:"Twee-factorauthenticatie is niet actief voor jouw account. Klik op onderstaande knop om 2FA aan te zetten.","get-started":"2FA instellen"},generating:{"scan-code":"Scan de code links met jouw 2FA app.",description:"Vul je One Time Password token in, en klik op 'Valideer & sla op' om de token na te kijken. Als de code correct is wordt 2FA aangezet voor jouw account.","error-title":"Er ging iets mis.","validate-save":"Valideer & sla op"}}},"one-time-password":"Eenmalig wachtwoord"}};var m={"tinect-2fa":{settings:{"user-detail":{title:"Uwierzytelnianie dwusk\u0142adnikowe",enabled:{title:"Uwierzytelnianie dwusk\u0142adnikowe jest w\u0142\u0105czone",description:"Gratulacje! Jeste\u015B bezpieczny! Aby wy\u0142\u0105czy\u0107 2FA dla swojego konta, kliknij przycisk poni\u017Cej.",disable:"Wy\u0142\u0105cz 2FA"},"not-enabled":{title:"Uwierzytelnianie dwusk\u0142adnikowe nie jest w\u0142\u0105czone",description:"Uwierzytelnianie dwusk\u0142adnikowe nie jest w\u0142\u0105czone dla Twojego konta. Kliknij przycisk poni\u017Cej, aby je skonfigurowa\u0107.","get-started":"Kliknij, aby rozpocz\u0105\u0107"},generating:{"scan-code":"Zeskanuj kod po lewej stronie za pomoc\u0105 aplikacji 2FA.",description:"Wprowad\u017A swoje has\u0142o jednorazowe i kliknij \u201EZweryfikuj i w\u0142\u0105cz\u201D, aby sprawdzi\u0107 kod i w\u0142\u0105czy\u0107 2FA dla swojego konta administratora.","error-title":"Co\u015B posz\u0142o nie tak","validate-save":"Zweryfikuj i zapisz"}}},"one-time-password":"Has\u0142o jednorazowe"}};var{ApiService:o}=Shopware.Classes,a=class extends o{constructor(t,e,n="_action/tinect-2fa"){super(t,e,n)}getSecret(t){let e=`${this.getApiBasePath()}/generate-secret`;return this.httpClient.get(e,{params:{holder:t},headers:this.getBasicHeaders()}).then(n=>o.handleResponse(n))}getUserStatus(t){return this.sendRequest("get",`user/${t}/status`)}saveUserSecret(t,e,n){return this.sendRequest("post",`user/${t}/secret`,{secret:e,code:n})}removeUserSecret(t){return this.sendRequest("delete",`user/${t}/secret`)}sendRequest(t,e,n=void 0){return this.httpClient.request({method:t,url:`${this.getApiBasePath()}/${e}`,data:n,headers:this.getBasicHeaders()}).then(d=>o.handleResponse(d))}getUserVerificationTicket(){let t=`${this.getApiBasePath()}/user-verification-ticket`;return this.httpClient.post(t,{},{headers:this.getBasicHeaders()}).then(e=>o.handleResponse(e).ticket)}};var{Application:c,Context:R}=Shopware;c.addServiceProvider("tinect2faService",i=>{let t=c.getContainer("init");return new a(t.httpClient,i.loginService)});var l=Shopware.Service("loginService");l.verifyUserByUsername=(i,t)=>Shopware.Service("tinect2faService").getUserVerificationTicket().catch(()=>"").then(e=>c.getContainer("init").httpClient.post("/oauth/token",{grant_type:"password",client_id:"administration",scope:"user-verified",username:i,password:t,tinect_2fa_ticket:e},{baseURL:R.api.apiPath})).then(e=>({access:e.data.access_token,expiry:e.data.expires_in,refresh:e.data.refresh_token}));l.verifyUserToken=i=>{let t=Shopware.Store.get("session").currentUser?.username??"";return l.verifyUserByUsername(t,i).then(({access:e})=>{if(typeof e=="string")return e;throw new Error("access Token should be of type String")})};Shopware.Component.register("tinect-user-otp",()=>Promise.resolve().then(()=>(k(),b)));Shopware.Component.override("sw-login-login",()=>Promise.resolve().then(()=>(F(),y)));Shopware.Component.getComponentRegistry().has("sw-profile-index-general")&&Shopware.Component.override("sw-profile-index-general",()=>Promise.resolve().then(()=>(U(),P)));Shopware.Component.getComponentRegistry().has("sw-users-permissions-user-detail")&&Shopware.Component.override("sw-users-permissions-user-detail",()=>Promise.resolve().then(()=>(x(),T)));Shopware.Locale.extend("de-DE",p);Shopware.Locale.extend("en-GB",u);Shopware.Locale.extend("fr-FR",h);Shopware.Locale.extend("nl-NL",g);Shopware.Locale.extend("pl-PL",m);})();
