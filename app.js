(function(){
var app=document.getElementById('app'),LABS=[],ST={};
try{ST=JSON.parse(localStorage.getItem('qz_stats')||'{}')}catch(e){}
function save(){try{localStorage.setItem('qz_stats',JSON.stringify(ST))}catch(e){}}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function clear(){app.textContent=''}
function plural(n){var m=n%10,h=n%100;return (m==1&&h!=11)?'вопрос':(m>=2&&m<=4&&(h<10||h>=20))?'вопроса':'вопросов'}

function home(){
  clear();
  app.appendChild(el('h1',null,'Выбери лабораторную'));
  app.appendChild(el('p','lead','Один верный ответ из четырёх. После каждого ответа сразу видно, правильно ли ты ответил.'));
  var total=LABS.reduce(function(s,l){return s+l.questions.length},0);
  app.appendChild(el('p','total','Всего: '+LABS.length+' лабораторных, '+total+' '+plural(total)));
  var g=el('div','grid');
  LABS.forEach(function(l){
    var s=ST[l.id]||{},b=el('button','lab');
    var left=el('span');left.appendChild(el('b',null,l.title));
    left.appendChild(el('small',null,l.questions.length+' '+plural(l.questions.length)));
    b.appendChild(left);
    var bd=el('span','badge'+(s.best===100?' done':''),s.best!=null?('лучший: '+s.best+'%'):'не пройдено');
    b.appendChild(bd);b.onclick=function(){setup(l)};g.appendChild(b);
  });
  app.appendChild(g);
  app.appendChild(el('p','note','Результаты хранятся только в твоём браузере.'));
}

function setup(l){
  clear();
  app.appendChild(el('h1',null,l.title));
  var p=el('div','panel');
  var n=l.questions.length;
  p.appendChild(el('p',null,'Вопросов в базе: '+n+'. Порядок вопросов и вариантов каждый раз перемешивается.'));
  var row=el('div','row');
  var b1=el('button','btn pri','Пройти все вопросы');b1.onclick=function(){run(l,shuffle(l.questions))};
  row.appendChild(b1);
  if(n>5){var b2=el('button','btn','Случайные 5');b2.onclick=function(){run(l,shuffle(l.questions).slice(0,5))};row.appendChild(b2)}
  var w=ST[l.id]&&ST[l.id].wrong;
  if(w&&w.length){var b3=el('button','btn','Работа над ошибками ('+w.length+')');b3.onclick=function(){
    var qs=l.questions.filter(function(q){return w.indexOf(q.q)>=0});run(l,shuffle(qs),true)};row.appendChild(b3)}
  p.appendChild(row);app.appendChild(p);
  var back=el('button','btn','← К списку лаб');back.onclick=home;app.appendChild(back);
}

function run(l,qs,fix){
  var i=0,score=0,wrong=[];
  function show(){
    clear();
    var q=qs[i];
    var meta=el('div','meta');meta.appendChild(el('span',null,l.title+(q.ai?'':'')));
    meta.appendChild(el('span',null,(i+1)+' / '+qs.length));app.appendChild(meta);
    var pr=el('div','prog'),pi=el('i');pi.style.width=(i/qs.length*100)+'%';pr.appendChild(pi);app.appendChild(pr);
    var h=el('div','q',q.q);if(q.ai)h.appendChild(el('span','tag','ИИ'));app.appendChild(h);
    var idx=shuffle([0,1,2,3]),btns=[];
    var next=el('button','btn pri',i<qs.length-1?'Далее →':'Результат');next.style.display='none';
    idx.forEach(function(k){
      var b=el('button','opt',q.o[k]);btns.push(b);
      b.onclick=function(){
        btns.forEach(function(x){x.disabled=true});
        var ok=k===q.a;
        b.classList.add(ok?'ok':'bad');
        if(!ok){btns[idx.indexOf(q.a)].classList.add('ok');wrong.push(q)}else score++;
        next.style.display='';next.focus();
      };
      app.appendChild(b);
    });
    next.onclick=function(){i++;if(i<qs.length)show();else finish()};
    var r=el('div','row');r.appendChild(next);app.appendChild(r);
    window.scrollTo(0,0);
  }
  function finish(){
    clear();
    var pct=Math.round(score/qs.length*100);
    var isAI=qs.some(function(x){return x.ai});
    if(!isAI){
      var s=ST[l.id]=ST[l.id]||{};
      if(!fix&&(s.best==null||pct>s.best))s.best=pct;
      var wl=(s.wrong||[]).filter(function(t){return !qs.some(function(x){return x.q===t})});
      wrong.forEach(function(x){if(wl.indexOf(x.q)<0)wl.push(x.q)});
      s.wrong=wl;save();
    }
    app.appendChild(el('h1',null,'Результат'));
    var p=el('div','panel');
    p.appendChild(el('div','score',score+' из '+qs.length+' ('+pct+'%)'));
    p.appendChild(el('p',null,pct===100?'Отлично, без ошибок!':pct>=70?'Хороший результат, посмотри ошибки ниже.':'Стоит повторить материал и пройти ещё раз.'));
    var row=el('div','row');
    var again=el('button','btn pri','Пройти ещё раз');again.onclick=function(){run(l,isAI?shuffle(qs):shuffle(fix?qs:l.questions),fix)};row.appendChild(again);
    var back=el('button','btn','К лабе');back.onclick=function(){setup(l)};row.appendChild(back);
    var h2=el('button','btn','К списку');h2.onclick=home;row.appendChild(h2);
    p.appendChild(row);app.appendChild(p);
    if(wrong.length){
      app.appendChild(el('h1',null,'Разбор ошибок'));
      wrong.forEach(function(q){
        var d=el('div','rev');d.appendChild(el('div',null,q.q));
        var a=el('div','y','Верно: '+q.o[q.a]);d.appendChild(a);app.appendChild(d);
      });
    }
    window.scrollTo(0,0);
  }
  show();
}

document.getElementById('home').onclick=home;
(window.QUESTIONS?Promise.resolve(window.QUESTIONS):fetch('questions.json').then(function(r){return r.json()})).then(function(d){LABS=d;home()})
  .catch(function(){app.appendChild(el('p','err','Не удалось загрузить вопросы'))});
})();
