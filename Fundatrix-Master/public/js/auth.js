const el=id=>document.getElementById(id), btn=el('account'), box=el('userbox')
function points(text){window.pointLabel=text;el('balance').textContent=text;if(el('pts'))el('pts').textContent=text}
async function connect(){
 const cfg=await fetch('/__/firebase/init.json').then(r=>r.json())
 if(!cfg.projectId||!cfg.apiKey)throw Error('Firebase Hosting configuration missing')
 const sdk='https://www.gstatic.com/firebasejs/13.5.1/'
 const [app,A,F]=await Promise.all(['app','auth','firestore'].map(m=>import(sdk+'firebase-'+m+'.js')))
 const instance=app.initializeApp(cfg),auth=A.getAuth(instance),db=F.getFirestore(instance)
 let stop=()=>{},uid=null
 A.onAuthStateChanged(auth,user=>{
 stop();uid=user?.uid;box.close();btn.disabled=false
 el('identity').textContent=user?.displayName||user?.email||''
 btn.textContent=user?'My account':'Sign in with Google'
 points(user?'Loading points…':'Sign in for points')
 btn.onclick=async()=>{
 if(user){box.showModal();return}
 try{await A.signInWithPopup(auth,new A.GoogleAuthProvider())}
 catch(e){alert('Google sign-in failed · '+e.code)}
 }
 if(user)stop=F.onSnapshot(F.doc(db,'fundatrixPoints',uid),snap=>{
 if(uid!==user.uid)return
 const n=snap.exists()?snap.data().balance:0
 points(Number.isSafeInteger(n)&&n>=0?n.toLocaleString()+' PTS':'Points unavailable')
 btn.textContent='Account · '+window.pointLabel
 },()=>{if(uid===user.uid)points('Points unavailable')})
 })
 el('logout').onclick=()=>A.signOut(auth).catch(()=>alert('Could not sign out. Retry.'))
}
connect().catch(e=>{console.error(e);btn.textContent='Sign-in unavailable';points('Check Firebase Hosting setup')})
