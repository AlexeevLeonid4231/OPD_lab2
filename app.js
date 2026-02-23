;(function(){
  var sections=[].slice.call(document.querySelectorAll("[data-section]"))
  var navList=document.getElementById("nav-list")
  var navToggle=document.getElementById("nav-toggle")
  function load(k,def){try{var v=localStorage.getItem("lab2_"+k);return v?JSON.parse(v):def}catch(e){return def}}
  function save(k,val){localStorage.setItem("lab2_"+k,JSON.stringify(val))}
  function uid(){return Math.random().toString(36).slice(2)}
  var DEFAULT_PVK=[
    {id:"analytical",title:"Аналитическое мышление"},
    {id:"attention",title:"Внимание к деталям"},
    {id:"communication",title:"Коммуникабельность"},
    {id:"teamwork",title:"Работа в команде"},
    {id:"stress",title:"Стрессоустойчивость"},
    {id:"learning",title:"Обучаемость"},
    {id:"responsibility",title:"Ответственность"},
    {id:"creativity",title:"Креативность"},
    {id:"problemsolving",title:"Решение проблем"},
    {id:"algthinking",title:"Алгоритмическое мышление"},
    {id:"systemthinking",title:"Системное мышление"},
    {id:"timemanagement",title:"Тайм-менеджмент"},
    {id:"selforganization",title:"Самоорганизация"},
    {id:"empathy",title:"Эмпатия"},
    {id:"initiative",title:"Инициативность"}
  ]
  var DEFAULT_EXPERTS=[
    {id:"e1",name:"Студент 1",email:"stud1@example.com"},
    {id:"e2",name:"Студент 2",email:"stud2@example.com"},
    {id:"e3",name:"Студент 3",email:"stud3@example.com"}
  ]
  var DEFAULT_PROFS=[
    {id:"p1",title:"Frontend-разработчик",desc:"Создание интерфейсов и пользовательского опыта."},
    {id:"p2",title:"Backend-разработчик",desc:"Серверная логика, базы данных, API."},
    {id:"p3",title:"QA-инженер",desc:"Обеспечение качества и автоматизация тестов."}
  ]
  function initDefaults(){
    if(!load("pvk",null)) save("pvk",DEFAULT_PVK)
    if(!load("experts",null)) save("experts",DEFAULT_EXPERTS)
    if(!load("professions",null)) save("professions",DEFAULT_PROFS)
    if(!load("ratings",null)) save("ratings",{}) 
  }
  function getPVK(){return load("pvk",DEFAULT_PVK)}
  function setPVK(arr){save("pvk",arr)}
  function getExperts(){return load("experts",DEFAULT_EXPERTS)}
  function setExperts(arr){save("experts",arr)}
  function getProfessions(){return load("professions",DEFAULT_PROFS)}
  function setProfessions(arr){save("professions",arr)}
  function getCurrentExpert(){return load("currentExpert",null)}
  function setCurrentExpert(id){save("currentExpert",id)}
  function getRatings(){return load("ratings",{})}
  function setRatings(obj){save("ratings",obj)}
  function showSection(id){sections.forEach(function(s){s.hidden=s.id!==id});history.replaceState(null,"","#"+id)}
  navToggle.addEventListener("click",function(){navList.classList.toggle("show")})
  document.querySelectorAll("[data-link]").forEach(function(a){
    a.addEventListener("click",function(){
      var id=a.getAttribute("href").replace("#","")
      showSection(id)
      navList.classList.remove("show")
      if(id==="pvk")renderPVK()
      if(id==="experts")renderExperts()
      if(id==="professions")renderProf()
      if(id==="evaluate")renderEvaluate()
      if(id==="results")renderResults()
    })
  })
  function fetchPVK(){
    return fetch("data/pvk.json").then(function(r){
      if(!r.ok) throw new Error("bad")
      return r.json()
    }).then(function(list){
      setPVK(list)
    }).catch(function(){})
  }
  function renderPVK(){
    var list=getPVK()
    var wrap=document.getElementById("pvk-list")
    wrap.innerHTML=list.map(function(p){return '<div class="card"><h3>'+p.title+'</h3></div>'}).join("")
  }
  function renderExperts(){
    var wrap=document.getElementById("experts-list")
    var curSel=document.getElementById("current-expert")
    var list=getExperts()
    wrap.innerHTML=list.map(function(e,i){return '<div class="card"><div><strong>'+e.name+'</strong> • '+e.email+'</div><button class="btn" data-del="'+i+'">Удалить</button></div>'}).join("")
    wrap.querySelectorAll("[data-del]").forEach(function(btn){
      btn.addEventListener("click",function(){
        var i=parseInt(btn.getAttribute("data-del"),10)
        var arr=getExperts()
        var removed=arr.splice(i,1)[0]
        setExperts(arr)
        var cur=getCurrentExpert()
        if(cur===removed.id){setCurrentExpert(arr[0]?arr[0].id:null)}
        renderExperts()
        renderEvaluate()
      })
    })
    curSel.innerHTML=list.map(function(e){return '<option value="'+e.id+'">'+e.name+'</option>'}).join("")
    var cur=getCurrentExpert()
    if(cur){curSel.value=cur}
    curSel.onchange=function(){setCurrentExpert(curSel.value)}
  }
  document.getElementById("add-expert").addEventListener("submit",function(e){
    e.preventDefault()
    var name=document.getElementById("ex-name").value.trim()
    var email=document.getElementById("ex-email").value.trim()
    var list=getExperts()
    var id=uid()
    list.push({id:id,name:name,email:email})
    setExperts(list)
    if(!getCurrentExpert())setCurrentExpert(id)
    e.target.reset()
    renderExperts()
    renderEvaluate()
  })
  function renderProf(){
    var list=getProfessions()
    var wrap=document.getElementById("prof-list")
    wrap.innerHTML=list.map(function(p,i){return '<div class="card"><h3>'+p.title+'</h3><p>'+p.desc+'</p><button class="btn" data-del="'+i+'">Удалить</button></div>'}).join("")
    wrap.querySelectorAll("[data-del]").forEach(function(btn){
      btn.addEventListener("click",function(){
        var i=parseInt(btn.getAttribute("data-del"),10)
        var arr=getProfessions()
        arr.splice(i,1)
        setProfessions(arr)
        renderProf()
        renderEvaluate()
        renderResults()
      })
    })
  }
  document.getElementById("add-prof").addEventListener("submit",function(e){
    e.preventDefault()
    var t=document.getElementById("pr-title").value.trim()
    var d=document.getElementById("pr-desc").value.trim()
    var list=getProfessions()
    list.push({id:uid(),title:t,desc:d})
    setProfessions(list)
    e.target.reset()
    renderProf()
    renderEvaluate()
  })
  function renderEvaluate(){
    var exSel=document.getElementById("eval-expert")
    var prSel=document.getElementById("eval-prof")
    var pvkWrap=document.getElementById("eval-pvk")
    var experts=getExperts()
    var profs=getProfessions()
    exSel.innerHTML=experts.map(function(e){return '<option value="'+e.id+'">'+e.name+'</option>'}).join("")
    var cur=getCurrentExpert()|| (experts[0]?experts[0].id:null)
    if(cur){exSel.value=cur}
    exSel.onchange=function(){setCurrentExpert(exSel.value)}
    prSel.innerHTML=profs.map(function(p){return '<option value="'+p.id+'">'+p.title+'</option>'}).join("")
    var pvk=getPVK()
    pvkWrap.innerHTML=pvk.map(function(v){
      return '<div class="pvk-item"><div><h4>'+v.title+'</h4></div><div><input type="checkbox" data-id="'+v.id+'" class="pvk-check"><input type="number" min="1" max="10" value="5" class="pvk-score" style="width:80px"></div></div>'
    }).join("")
  }
  document.getElementById("save-eval").addEventListener("click",function(){
    var status=document.getElementById("eval-status")
    var expert=document.getElementById("eval-expert").value
    var prof=document.getElementById("eval-prof").value
    var checks=[].slice.call(document.querySelectorAll("#eval-pvk .pvk-item"))
    var chosen=[]
    checks.forEach(function(row){
      var cb=row.querySelector(".pvk-check")
      var sc=row.querySelector(".pvk-score")
      if(cb.checked){
        var id=cb.getAttribute("data-id")
        var val=parseInt(sc.value,10)||0
        chosen.push({id:id,score:Math.max(1,Math.min(10,val))})
      }
    })
    if(chosen.length<5||chosen.length>10){status.textContent="Выберите от 5 до 10 ПВК";return}
    var ratings=getRatings()
    ratings[prof]=ratings[prof]||{}
    ratings[prof][expert]={}
    chosen.forEach(function(it){ratings[prof][expert][it.id]=it.score})
    setRatings(ratings)
    status.textContent="Сохранено"
    renderResults()
  })
  function avg(arr){if(!arr.length)return 0;var s=arr.reduce(function(a,b){return a+b},0);return s/arr.length}
  function stddev(arr){if(arr.length<2)return 0;var m=avg(arr);var v=avg(arr.map(function(x){return (x-m)*(x-m)}));return Math.sqrt(v)}
  function renderResults(){
    var profSel=document.getElementById("res-prof")
    var profs=getProfessions()
    profSel.innerHTML=profs.map(function(p){return '<option value="'+p.id+'">'+p.title+'</option>'}).join("")
    var prof=profSel.value|| (profs[0]?profs[0].id:null)
    if(profSel.value!==prof)profSel.value=prof
    var pvk=getPVK()
    var ratings=getRatings()[prof]||{}
    var pvkMap={}
    pvk.forEach(function(p){pvkMap[p.id]=p.title})
    var byPvk={}
    Object.keys(ratings).forEach(function(ex){
      var r=ratings[prof][ex]
      Object.keys(r).forEach(function(pid){
        byPvk[pid]=byPvk[pid]||[]
        byPvk[pid].push({expert:ex,score:r[pid]})
      })
    })
    var cards=document.getElementById("res-summary")
    var rows=Object.keys(byPvk).map(function(pid){
      var scores=byPvk[pid].map(function(x){return x.score})
      var m=avg(scores)
      var s=stddev(scores)
      var agree=s<=1.5
      return {pid:pid,title:pvkMap[pid]||pid,mean:Math.round(m*10)/10,std:Math.round(s*10)/10,agree:agree}
    }).sort(function(a,b){return b.mean-a.mean})
    cards.innerHTML=rows.length?rows.map(function(r){
      return '<div class="card"><h3>'+r.title+'</h3><div>Средняя значимость: '+r.mean+'</div><div>Разброс (σ): '+r.std+' <span class="badge '+(r.agree?'ok':'warn')+'">'+(r.agree?'согласовано':'несогласовано')+'</span></div></div>'
    }).join(""):'<div class="card"><div class="muted">Нет оценок</div></div>'
    var expertBox=document.getElementById("res-experts")
    var expertList=getExperts()
    var meanByPvk={}
    rows.forEach(function(r){meanByPvk[r.pid]=r.mean})
    var deviations=expertList.map(function(ex){
      var r=ratings[ex.id]||{}
      var scores=ratings[ex.id]?Object.keys(ratings[ex.id]).map(function(pid){return ratings[ex.id][pid]}):[]
      var sum=0,count=0
      if(ratings[ex.id]){
        Object.keys(ratings[ex.id]).forEach(function(pid){
          if(meanByPvk[pid]!=null){
            var diff=ratings[ex.id][pid]-meanByPvk[pid]
            sum+=diff*diff
            count++
          }
        })
      }
      var rmse=count?Math.sqrt(sum/count):Infinity
      return {id:ex.id,name:ex.name,email:ex.email,rmse:Math.round(rmse*100)/100}
    }).sort(function(a,b){return a.rmse-b.rmse})
    var html='<table class="table"><thead><tr><th>Эксперт</th><th>RMSE</th><th>Комментарий</th></tr></thead><tbody>'
    html+=deviations.map(function(e,i){
      var comment=isFinite(e.rmse)?(e.rmse<=1.0?"высокая согласованность":e.rmse<=2.0?"умеренная":"низкая согласованность"):"нет данных"
      return '<tr><td>'+e.name+' ('+e.email+')</td><td>'+(isFinite(e.rmse)?e.rmse:"—")+'</td><td>'+comment+(i===0 && isFinite(e.rmse)?" • наиболее согласованный":"")+'</td></tr>'
    }).join("")
    html+='</tbody></table>'
    expertBox.innerHTML=html
    profSel.onchange=function(){renderResults()}
  }
  function bootstrap(){
    initDefaults()
    fetch("data/pvk.json").then(function(r){if(!r.ok)throw new Error();return r.json()}).then(function(list){setPVK(list)}).catch(function(){})
    renderPVK()
    renderExperts()
    renderProf()
    renderEvaluate()
    renderResults()
    var hash=location.hash.replace("#","")||"home"
    showSection(hash)
  }
  bootstrap()
})()

