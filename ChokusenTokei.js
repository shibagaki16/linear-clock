
const cs = document.getElementById('myCanvas');
const ctx = cs.getContext('2d');
let timeUnit = 0;
let offsetPast = 0;
let pastNeedlepos = 0;
let leftScaleNum_P = 0;
let rightScaleNum_P = 0;
let scaleInterval_P = 0;
let transition1 = 0;
let transition2 = 0;
let unit_P =0;
let left_ref;
let left_ref_P;
let right_ref_P;
let right_ref2_P;
let scaleInterval;
let right_ref;
let scaleDev;
let intervalArray = [];
let ww;
let wh;
let leftScaleNum_W;
let leftScale_W;
let rightScale_W;
let offsetLine;
let tick_s = 0.6;
let tick_l = 6;
let leftText;
let rightText;
const tr_time = 28;
let refScale_Tick = 80;
let nGap = 3;
let needlePos = 0;
let rightText2;
let left_ref_N;
let right_ref_N;
let right_ref2_N;
let leftScale_P;
let rightScale_P;
let pendingAction = null;
const Titles = ["1 minute","1 hour","1 day","1 week","1 month","1 year","1 decade","1 century","1 Millennium"]
//URL の # に使う単位の名前（例：…/#day）
const UnitNames = ["minute","hour","day","week","month","year","decade","century","millennium"];
const minTickGap = 2.5;   //目盛りの間隔がこれより狭いときは細かい目盛りを描かない（px）

//設定の保存（保存できないブラウザでもそのまま動くようにする）
function loadSetting(key){
    try{
        return localStorage.getItem('linear-clock:' + key);
    }
    catch(e){
        return null;
    }
}
function saveSetting(key, value){
    try{
        localStorage.setItem('linear-clock:' + key, value);
    }
    catch(e){
    }
}
//週の始まり　0:日曜, 1:月曜
let weekStart = loadSetting('week-start') === 'mon' ? 1 : 0;

//#day や #3 から単位の番号を返す。見つからなければ -1
function unitFromHash(){
    const name = decodeURIComponent(location.hash.slice(1)).toLowerCase();
    if(/^[1-9]$/.test(name)){
        return Number(name) - 1;
    }
    return UnitNames.indexOf(name);
}
if(unitFromHash() >= 0){
    timeUnit = unitFromHash();
}
let hashUnit = -1;

function drawLoop(){
    const begin = Date.now();
    
    //時刻取得
    let date = new Date();
    let yearNow = date.getFullYear();
    let monthNow = date.getMonth();
    let dateNow =  date.getDate();
    let dayNow = date.getDay();
    let hourNow = date.getHours();
    let minuteNow = date.getMinutes(); 
    let secondNow = date.getSeconds();
    let milliNow = date.getMilliseconds();
    //週の何日目か（週の始まりの曜日を0とする）
    const weekDay = (dayNow - weekStart + 7) % 7;

    //月､年の長さ
    let monthLength = new Date(yearNow, monthNow+1, 0).getDate();
    let yearLength = 365;
    if(new Date(yearNow, 2, 0).getDate() == 28){
        yearLength = 365;
    }
    else if(new Date(yearNow, 2, 0).getDate() == 29){
        yearLength = 366;
    }
    //目盛りの刻み　0:一分, 1:一時間, 2:一日, 3:一週間, 4:一ヵ月, 5:一年, 6:十年紀（一年代）, 7:百年紀（一世紀）, 8:千年紀
    intervalArray = [60,60,24,7,monthLength,yearLength,10,10,10];

    //今年の何日目か（0始まり）と、1年のうちの進み具合（0〜1）
    const dayOfYear = Math.round((new Date(yearNow, monthNow, dateNow) - new Date(yearNow, 0, 1)) / 86400000);
    const yearFrac = (dayOfYear + hourNow/24 + minuteNow/1440) / yearLength;

    //画面更新（高解像度ディスプレイではピクセル比の分だけ細かく描く）
    ww = window.innerWidth;
    wh = window.innerHeight;
    const dpr = window.devicePixelRatio || 1;
    if(cs.width != Math.round(ww*dpr) || cs.height != Math.round(wh*dpr)){
        cs.width = Math.round(ww*dpr);
        cs.height = Math.round(wh*dpr);
        cs.style.width = ww + "px";
        cs.style.height = wh + "px";
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.textAlign = "start";
    ctx.clearRect(0, 0, ww, wh);
    refScale_Tick = wh / 10;

    //直線
    ctx.fillStyle = "rgba(" + [240, 240, 240, 1] + ")"
    ctx.fillRect(0, wh/2, ww, 4);

    //遷移1
    let tr_able = 0;
    offsetLine = 0;
    if(secondNow == 59){
        if(timeUnit == 0){
            tr_able = 1;
        }
        else if(minuteNow == 59){
            if(timeUnit == 1){
                tr_able = 1;
            }
            else if(hourNow == 23){
                if(timeUnit == 2){
                    tr_able = 1;
                }
                else if((weekDay == 6 && timeUnit == 3) || (dateNow == monthLength && timeUnit == 4)){
                    tr_able = 1;
                }
                else if(dateNow == monthLength && monthNow == 11){
                    if(timeUnit == 5){
                        tr_able = 1;
                    }
                    else if(yearNow % 10 == 9){
                        if(timeUnit == 6){
                            tr_able = 1;
                        }
                        else if(yearNow % 100 == 99){
                            if(timeUnit == 7){
                                tr_able = 1;
                            }
                            else if(yearNow % 1000 == 999){
                                if(timeUnit == 8){
                                    tr_able = 1;
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    if(tr_able==1){
        if(transition2 == 0){
        transition1 = 1;
        offsetLine = -(8*ww/10 * (milliNow/1000));
        }
    }
    else{
        transition1 = 0;
        offsetLine = 0;
    }

    if(transition2 >= tr_time){
        transition2 = 0;
    }

    //通常の目盛り
    //基準目盛り
    if(transition2 != 0){
        ctx.fillStyle = "rgba(" + [0, 0, 0, 0] + ")";
    }
    else{
        ctx.fillStyle = "rgba(" + [240, 240, 240, 1] + ")";
    }
    left_ref = ww/10 + offsetLine;
    right_ref = 9*ww/10 + offsetLine;
    const right_ref2 = 19*ww/10 + offsetLine;
    
    ctx.fillRect(left_ref,wh/2-refScale_Tick,tick_l,refScale_Tick);
    ctx.fillRect(right_ref,wh/2-refScale_Tick,tick_l,refScale_Tick);
    ctx.fillRect(right_ref2,wh/2-refScale_Tick,tick_l,refScale_Tick);
    //刻み目盛り（間隔が狭すぎて帯のようになるときは描かない）
    scaleDev = intervalArray[timeUnit];
    scaleInterval = (right_ref - left_ref) / scaleDev;
    if(scaleInterval >= minTickGap){
        for(let i = 1;i < scaleDev*3;i++){
            if(i != scaleDev){
                ctx.fillRect(left_ref + (scaleInterval * i),wh/2-refScale_Tick/2,tick_s,refScale_Tick/2);
            }
        }
        for(let i = 1;i < scaleDev;i++){
            ctx.fillRect(left_ref - (scaleInterval * i),wh/2-refScale_Tick/2,tick_s,refScale_Tick/2);
        }
    }
    //1年の表示では、各月の1日を少し長い目盛りにする
    if(timeUnit == 5){
        const monthTick = refScale_Tick * 0.75;
        for(let k = -1; k < 3; k++){
            for(let m = 0; m < 12; m++){
                if(m == 0 && k >= 0){
                    continue;   //1月1日は基準目盛り
                }
                const monthStart = Math.round((new Date(yearNow, m, 1) - new Date(yearNow, 0, 1)) / 86400000);
                const x = left_ref + (k * yearLength + monthStart) * scaleInterval;
                if(x > -10 && x < ww + 10){
                    ctx.fillRect(x, wh/2 - monthTick, tick_s * 2, monthTick);
                }
            }
        }
    }


    //針
    switch(timeUnit){
        case 0:
            needlePos = scaleInterval*(secondNow + milliNow/1000)+nGap;
            break;
        case 1:
            needlePos = scaleInterval*(minuteNow + (secondNow + milliNow/1000)/60)+nGap;
            break;
        case 2:
            needlePos = scaleInterval*(hourNow + (minuteNow + secondNow/60)/60)+nGap;
            break;
        case 3:
            needlePos = scaleInterval*(weekDay + (hourNow + minuteNow/60)/24)+nGap;
            break;
        case 4:
            needlePos = scaleInterval*(dateNow - 1 + (hourNow + minuteNow/60)/24)+nGap;
            break;
        case 5:
            needlePos = scaleInterval*(yearFrac * yearLength)+nGap;
            break;
        case 6:
            needlePos = scaleInterval*(yearNow % 10 + yearFrac)+nGap;
            break;
        case 7:
            needlePos = scaleInterval/10*(yearNow % 100 + yearFrac)+nGap;
            break;
        case 8:
            needlePos = scaleInterval/100*(yearNow % 1000 + yearFrac)+nGap;
            break;
    }
    //色
    if(transition2 == 0){
        let s = Math.floor((needlePos-nGap)/scaleInterval) * scaleInterval;
        ctx.fillStyle = "rgba(" + [240, 0, 0, 0.5] + ")";
        if(s == 0){
            ctx.fillRect(s+tick_l+ left_ref,wh/2-refScale_Tick/2,Math.max(2, scaleInterval-tick_l),refScale_Tick/2);
        }
        else{
            ctx.fillRect(s+tick_s+ left_ref,wh/2-refScale_Tick/2,Math.max(2, scaleInterval-tick_s),refScale_Tick/2);
        }
    }

    if(transition2 == 1){
        left_ref = ww/10 + offsetLine;
        right_ref = 9*ww/10 + offsetLine;
        //新しい（大きい）単位の目盛りのうち、今いる1区間に古い目盛り全体を縮める
        scaleDev = intervalArray[timeUnit];
        scaleInterval = (right_ref - left_ref) / scaleDev;
        leftScaleNum_W = Math.floor((needlePos - nGap)/scaleInterval);
        leftScale_W = left_ref + (scaleInterval * leftScaleNum_W);
        rightScale_W = leftScale_W + scaleInterval;
    }

    if(transition2 > 0){
        if(transition2 < tr_time){
            let ofn = (pastNeedlepos - needlePos) * ((tr_time - transition2)/tr_time);
            needlePos += ofn;
            transition2++;
        }
    }
            //ctx.fillStyle = "rgba(" + [220, 50, 0, 1] + ")";
            ctx.strokeStyle ="rgba(" + [240, 240, 240, 1] + ")";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(left_ref + needlePos, wh/2 + 10);
            ctx.lineTo(left_ref + needlePos - 10, wh/2+50);
            ctx.lineTo(left_ref + needlePos + 10, wh/2+50);
            ctx.closePath();
            //ctx.fill();    
            ctx.stroke();
            ctx.fillStyle ="rgba(" + [240, 240, 240, 1] + ")";

    //文字
    switch(timeUnit){
        case 0:
            leftText = minuteNow;
            rightText = (minuteNow + 1) % 60;
            rightText2 = (minuteNow + 2) % 60;
            break;
        case 1:
            leftText = hourNow;
            rightText = (hourNow + 1) % 24;
            rightText2 = (hourNow + 2) % 24;
            break;
        case 2:
            leftText = dateNow;
            rightText = new Date(yearNow, monthNow, dateNow + 1).getDate();
            rightText2 = new Date(yearNow, monthNow, dateNow + 2).getDate();
            break;
        case 3:
            //週の始まり（日曜または月曜）の日付。月をまたいでも正しい日付になるよう Date で数える
            leftText = new Date(yearNow, monthNow, dateNow - weekDay).getDate();
            rightText = new Date(yearNow, monthNow, dateNow - weekDay + 7).getDate();
            rightText2 = new Date(yearNow, monthNow, dateNow - weekDay + 14).getDate();
            break;
        case 4:
            leftText = monthNow+1;
            if(monthNow + 2 > 12){
                rightText = monthNow + 2 - 12;
            }
            else{
                rightText = monthNow + 2;
            }
            if(monthNow + 3 > 12){
                rightText2 = monthNow + 3 - 12;
            }
            else{
                rightText2 = monthNow + 3;
            }
            break;
        case 5:
            leftText = yearNow;
            rightText = yearNow + 1;
            rightText2 = yearNow + 2;
            break;
        case 6:
            leftText = Math.floor(yearNow / 10)*10 + "s";
            rightText = (Math.floor(yearNow / 10)*10 + 10) + "s";
            rightText2 = (Math.floor(yearNow / 10)*10 + 20) + "s";
            break;
        //針は「xx00年」を区切りにしているので、番号もそれに合わせる（2000年は21世紀の頭として表示）
        case 7:
            leftText = Math.floor(yearNow / 100) + 1;
            rightText = Math.floor(yearNow / 100) + 2;
            rightText2 = Math.floor(yearNow / 100) + 3;
            break;
        case 8:
            leftText = Math.floor(yearNow / 1000) + 1;
            rightText = Math.floor(yearNow / 1000) + 2;
            rightText2 = Math.floor(yearNow / 1000) + 3;
            break;
    }
    let Title = Titles[timeUnit];
    if(transition2 != 0){
        ctx.fillStyle = "rgba(" + [240, 240, 240, (transition2)/tr_time] + ")"
    }
    else{
        ctx.fillStyle = "rgba(" + [240, 240, 240, 1] + ")"
    }
    let tsz;
    let ssz;
    //縦長の画面では文字が横にはみ出さないよう、幅からも大きさを抑える
    const fontBase = Math.min(refScale_Tick, ww / 12);
    if(fontBase > 40){
        tsz = fontBase;
        ssz = fontBase*3/5;
    }
    else{
        tsz = 40;
        ssz = 24;
    }
    //タイトル文字（左下の shibagaki16.jp へのリンクと重ならない高さに置く）
    ctx.font = '600 '+ tsz +'px sans-serif';
    ctx.fillText(Title, ssz, wh - Math.max(ssz, 30 + tsz/4));
    //目盛り文字
    ctx.font = '600 '+ ssz +'px sans-serif';
    ctx.textAlign = "center"
    ctx.fillText(leftText, left_ref+nGap, wh/2 - refScale_Tick * 1.3);
    ctx.fillText(rightText, right_ref+nGap, wh/2 - refScale_Tick * 1.3);
    ctx.fillText(rightText2, right_ref2+nGap, wh/2 - refScale_Tick * 1.3);

    //切り替えのアニメーション中でなければ、下の2つの目盛りは透明なので描かない
    if(transition2 != 0){
    //1の目盛り(内側)
    //基準目盛り
    let refScale_Tick_N;
    if(transition2 != 0){
        if(unit_P > timeUnit){
            ctx.fillStyle = "rgba(" + [240, 240, 240, transition2/tr_time] + ")";
            refScale_Tick_N = refScale_Tick * (transition2/tr_time);
        }
        else{
            ctx.fillStyle = "rgba(" + [240, 240, 240, (tr_time-transition2)/tr_time] + ")";
            refScale_Tick_N = refScale_Tick * ((tr_time - transition2)/tr_time);
        }
    }
    else{
        ctx.fillStyle = "rgba(" + [240, 240, 240, 0] + ")";
    }
    left_ref = ww/10 + offsetLine;
    right_ref = 9*ww/10 + offsetLine;
    left_ref_N = ww/10 + offsetLine;
    right_ref_N = 9*ww/10 + offsetLine;
    right_ref2_N = 19*ww/10 + offsetLine;
    let scaleDev_N = intervalArray[timeUnit];
    if(transition2 != 0 && unit_P > timeUnit){
        left_ref_N = leftScale_P - (leftScale_P - left_ref) * ((transition2)/tr_time);
        right_ref_N = rightScale_P + (right_ref - rightScale_P) * ((transition2)/tr_time);
        scaleDev_N = intervalArray[timeUnit];
    }
    else if(transition2 != 0 && unit_P < timeUnit){
        left_ref_N = left_ref + (leftScale_W - left_ref) * ((transition2)/tr_time);
        right_ref_N = right_ref - (right_ref - rightScale_W) * ((transition2)/tr_time);
        scaleDev_N = intervalArray[timeUnit - 1];
    }
    ctx.fillRect(left_ref_N,wh/2-refScale_Tick_N,tick_l,refScale_Tick_N);
    ctx.fillRect(right_ref_N,wh/2-refScale_Tick_N,tick_l,refScale_Tick_N);
    ctx.fillRect(right_ref2_N,wh/2-refScale_Tick_N,tick_l,refScale_Tick_N);
    //刻み目盛り
    scaleDev = intervalArray[timeUnit];
    scaleInterval = (right_ref_N - left_ref_N) / scaleDev_N;
    for(let i = 1;i < scaleDev_N*20;i++){
        if(i != scaleDev_N){
            const numScale_Tick = 20
            ctx.fillRect(left_ref_N + (scaleInterval * i),wh/2-refScale_Tick_N/2,tick_s,refScale_Tick_N/2);
        }
    }
    for(let i = 1;i < scaleDev_N*10;i++){
        const numScale_Tick = 20
        ctx.fillRect(left_ref_N - (scaleInterval * i),wh/2-refScale_Tick_N/2,tick_s,refScale_Tick_N/2);
    }

    //2の目盛り(外側)
    //基準目盛り
    let refScale_Tick_P;
    if(transition2 != 0){
        if(unit_P < timeUnit){
            ctx.fillStyle = "rgba(" + [240, 240, 240, transition2/tr_time] + ")";
            refScale_Tick_P = refScale_Tick * (transition2/tr_time);
        }
        else{
            ctx.fillStyle = "rgba(" + [240, 240, 240, (tr_time-transition2)/tr_time] + ")";
            refScale_Tick_P = refScale_Tick * ((tr_time - transition2)/tr_time);
        }    }
    else{
        ctx.fillStyle = "rgba(" + [240, 240, 240, 0] + ")";
    }
    left_ref_P = ww/10 + offsetLine;
    right_ref_P = 9*ww/10 + offsetLine;
    right_ref2_P = 19*ww/10 + offsetLine;
    let scaleDev_P = intervalArray[timeUnit];
    if(transition2 != 0 && unit_P > timeUnit){
        left_ref_P = left_ref - (leftScale_P - left_ref) * ((transition2)/tr_time);
        right_ref_P = right_ref - (rightScale_P - right_ref) * ((transition2)/tr_time);
        scaleDev_P = intervalArray[timeUnit + 1];
    }
    else if(transition2 != 0 && unit_P < timeUnit){
        left_ref_P = left_ref - (leftScale_W - left_ref) * ((tr_time-transition2)/tr_time);
        right_ref_P = right_ref + (right_ref - rightScale_W) * ((tr_time-transition2)/tr_time);
        scaleDev_P = intervalArray[timeUnit];
    }
    ctx.fillRect(left_ref_P,wh/2-refScale_Tick_P,tick_l,refScale_Tick_P);
    ctx.fillRect(right_ref_P,wh/2-refScale_Tick_P,tick_l,refScale_Tick_P);
    ctx.fillRect(right_ref2,wh/2-refScale_Tick_P,tick_l,refScale_Tick_P);
    //刻み目盛り
    let scaleInterval_P = (right_ref_P - left_ref_P) / scaleDev_P;
    for(let i = 1;i < scaleDev_P*20;i++){
        if(i != scaleDev_P){
            const numScale_Tick = 20
            ctx.fillRect(left_ref_P + (scaleInterval_P * i),wh/2-refScale_Tick_P/2,tick_s,refScale_Tick_P/2);
        }
    }
    for(let i = 1;i < scaleDev_P*10;i++){
        const numScale_Tick = 20
        ctx.fillRect(left_ref_P - (scaleInterval_P * i),wh/2-refScale_Tick_P/2,tick_s,refScale_Tick_P/2);
    }
    }


    //アニメーション中に受けた操作を、終わってから実行する
    if(pendingAction && transition1 == 0 && transition2 == 0){
        const action = pendingAction;
        pendingAction = null;
        action();
    }

    //今の単位を URL の # に書いておく（履歴は増やさない）
    if(hashUnit != timeUnit){
        hashUnit = timeUnit;
        try{
            history.replaceState(null, '', '#' + UnitNames[timeUnit]);
        }
        catch(e){
        }
    }

    const end = Date.now();
    setTimeout(drawLoop, Math.max(0, 33 - (end - begin)));
}

//単位を1つ大きく／小さくする。切り替えられたら true を返す
function scaleUp(){
    if(timeUnit < 8 && transition2 == 0 && transition1 == 0){
        unit_P = timeUnit;
        timeUnit++;
        pastNeedlepos = needlePos;
        transition2 = 1;
        return true;
    }
    return false;
}
function scaleDown(){
    if(timeUnit > 0 && transition2 == 0 && transition1 == 0){
        unit_P = timeUnit;
        timeUnit--;
        pastNeedlepos = needlePos;
        left_ref = ww/10 + offsetLine;
        right_ref = 9*ww/10 + offsetLine;
        scaleDev = intervalArray[unit_P];
        scaleInterval = (right_ref - left_ref) / scaleDev;
        leftScaleNum_P = Math.floor((pastNeedlepos - nGap)/scaleInterval);
        leftScale_P= left_ref + (scaleInterval * leftScaleNum_P);
        rightScale_P = leftScale_P + scaleInterval;
        scaleInterval_P = scaleInterval;
        transition2 = 1;
        return true;
    }
    return false;
}
//数字キーで単位を選ぶ。となりの単位ならアニメーションで、離れた単位ならすぐに切り替える
function setUnit(unit){
    if(transition1 != 0 || transition2 != 0){
        return false;
    }
    if(unit == timeUnit + 1){
        return scaleUp();
    }
    else if(unit == timeUnit - 1){
        return scaleDown();
    }
    timeUnit = unit;
    return true;
}
//操作を受け付ける。切り替えアニメーションや繰り上がりの最中なら、終わるまで待ってから実行する（最後の1回分だけ覚える）
function request(action){
    //初めて開いたときの説明は、操作を始めたらしまう
    if(helpFirstVisit){
        closeHelp();
    }
    pendingAction = null;
    if(!action()){
        pendingAction = action;
    }
}

//キー操作（テンキーの数字も使える）
document.addEventListener('keydown', event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.isComposing) {
        return;
    }
    //説明パネルのボタンを操作しているときは、ボタンの操作を優先する
    const onButton = event.target instanceof HTMLButtonElement;
    if (event.key === 'ArrowUp') {
        event.preventDefault();
        request(scaleUp);
    }
    else if (event.key === 'ArrowDown') {
        event.preventDefault();
        request(scaleDown);
    }
    else if (event.key === '?' || event.code === 'KeyH') {
        toggleHelp();
    }
    else if (event.key === 'Escape') {
        closeHelp();
    }
    else if (event.code === 'KeyF') {
        toggleFullscreen();
    }
    else if (event.code === 'KeyW') {
        toggleWeekStart();
    }
    else if (!onButton) {
        //キーの位置で見るので、数字キーが別の文字を出すキーボード配列でも動く
        const digit = /^(?:Digit|Numpad)([1-9])$/.exec(event.code);
        if (digit) {
            const unit = Number(digit[1]) - 1;
            request(() => setUnit(unit));
        }
    }
});

//マウスホイール・トラックパッド
//下へスクロール（deltaY が正）で大きい単位、上へで小さい単位。トラックパッドのピンチは広げると小さい単位
//
//トラックパッドは指を離したあとも「慣性」のイベントを1秒以上送り続ける。
//これを同じ操作の続きとして1段だけ動かしつつ、次のスワイプは取りこぼさないよう、次のどれかで「新しい操作」とみなす
//  ・120ms 以上イベントが途切れた
//  ・向きが逆になった（慣性は向きが変わらない）
//  ・慣性のように10回以上続けて小さくなっていた値が、いちばん小さいときの2倍以上に増えた
//    （慣性の途中で指を置いて、またスワイプした。指の速さの小さな揺れでは反応しない）
const WHEEL_STEP = 24;       //これだけスクロールしたら1段動かす（px）
const PINCH_STEP = 12;       //Chrome のトラックパッドのピンチ（ctrlKey 付きのホイール）
const WHEEL_GAP = 120;       //これ以上途切れたら新しい操作（ms）
let wheelSum = 0;
let wheelLast = 0;
let wheelLocked = false;     //この操作ではもう1段動かした
let wheelDir = 0;
let wheelPrevAbs = 0;
let wheelFalling = 0;        //値が続けて小さくなった回数
let wheelMin = 0;            //1段動かしてからの、いちばん小さい値
let wheelFallingAtMin = 0;   //いちばん小さくなったとき、それまで何回続けて小さくなっていたか
const wheelDebug = new URLSearchParams(location.search).has('debug');
const wheelLog = [];

window.addEventListener('wheel', (event) => {
    event.preventDefault();
    //処理した時刻ではなく、イベントが起きた時刻で間隔を測る（描画で忙しいときに「途切れた」と誤らないように）
    const now = event.timeStamp || performance.now();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? wh : 1;
    const dy = event.deltaY * unit;
    const dx = event.deltaX * unit;
    const abs = Math.abs(dy);
    const gap = now - wheelLast;
    wheelLast = now;
    let note = '';

    if(Math.abs(dx) > abs){
        note = '横向きなので無視';
    }
    else if(dy != 0){
        //マウスのホイールの1目盛り（行単位、または wheelDelta が 120 の倍数）は、その1回で動かす
        const notch = event.deltaMode !== 0 || (event.wheelDeltaY && event.wheelDeltaY % 120 === 0);
        let fresh = gap > WHEEL_GAP;
        if(!fresh && wheelLocked){
            if(Math.sign(dy) != wheelDir && abs >= 2){
                fresh = true;
                note = '逆向き→新しい操作 ';
            }
            else if(wheelFallingAtMin >= 10 && abs > wheelMin * 2 + 4){
                fresh = true;
                note = '再加速→新しい操作 ';
            }
        }
        else if(fresh){
            note = '途切れ→新しい操作 ';
        }
        //同じ値が続くあいだは数を変えない
        if(abs < wheelPrevAbs){
            wheelFalling++;
        }
        else if(abs > wheelPrevAbs){
            wheelFalling = 0;
        }
        wheelPrevAbs = abs;
        if(abs <= wheelMin){
            wheelMin = abs;
            wheelFallingAtMin = wheelFalling;
        }
        if(fresh){
            wheelSum = 0;
            wheelLocked = false;
        }
        if(wheelLocked){
            note += '慣性なので無視';
        }
        else{
            wheelSum += dy;
            const step = event.ctrlKey ? PINCH_STEP : WHEEL_STEP;
            if(notch || Math.abs(wheelSum) >= step){
                wheelDir = Math.sign(wheelSum);
                wheelLocked = true;
                wheelFalling = 0;
                wheelMin = abs;
                wheelFallingAtMin = 0;
                note += wheelDir > 0 ? '▲ 大きい単位へ' : '▼ 小さい単位へ';
                request(wheelDir > 0 ? scaleUp : scaleDown);
                wheelSum = 0;
            }
            else{
                note += '合計 ' + Math.round(wheelSum);
            }
        }
    }
    if(wheelDebug){
        wheelLog.push([Math.round(gap), Math.round(dy * 10) / 10, event.deltaMode, event.wheelDeltaY, event.ctrlKey ? 'ctrl' : '', note].join('\t'));
        if(wheelLog.length > 400){
            wheelLog.shift();
        }
        showWheelLog();
    }
}, { passive: false });

//Safari のトラックパッドのピンチ（gesture イベント）。ページが拡大されないようにして、時計の操作に使う
let gestureDone = false;
window.addEventListener('gesturestart', (event) => {
    event.preventDefault();
    gestureDone = false;
});
window.addEventListener('gesturechange', (event) => {
    event.preventDefault();
    if(gestureDone){
        return;
    }
    if(event.scale > 1.2){
        gestureDone = true;
        request(scaleDown);
    }
    else if(event.scale < 0.83){
        gestureDone = true;
        request(scaleUp);
    }
});
window.addEventListener('gestureend', (event) => {
    event.preventDefault();
});

//?debug を付けて開くと、届いたホイールのイベントと判定を画面に出す（トラックパッドの検証用）
let wheelLogBox = null;
function showWheelLog(){
    if(!wheelLogBox){
        wheelLogBox = document.createElement('pre');
        wheelLogBox.className = 'wheel-log';
        wheelLogBox.title = 'クリックでログをコピー';
        wheelLogBox.addEventListener('click', () => {
            const text = '間隔ms\tdeltaY\tmode\twheelDeltaY\tctrl\t判定\n' + wheelLog.join('\n');
            navigator.clipboard?.writeText(text).then(() => { wheelLogBox.dataset.copied = '1'; });
        });
        document.body.appendChild(wheelLogBox);
    }
    wheelLogBox.textContent = '間隔ms  deltaY  mode  wheelDeltaY  ctrl  判定（クリックで全ログをコピー）\n' + wheelLog.slice(-28).join('\n');
}

//タッチ操作
//上へスワイプ：大きい単位、下へスワイプ：小さい単位
//ピンチアウト（2本指で広げる）：小さい単位、ピンチイン：大きい単位
//タップ：説明を出す、ダブルタップ：全画面
let touchStartX = null;
let touchStartY = null;
let touchStartT = 0;
let pinchStart = 0;
let pinchNow = 0;
let lastTapT = 0;
let lastTapX = 0;
let lastTapY = 0;
let lastTouchT = 0;
function pinchDistance(touches){
    return Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
}
window.addEventListener('touchstart', (event) => {
    lastTouchT = Date.now();
    //左下のリンクや説明パネルなど、キャンバスの外を触ったときは何もしない
    if(event.target !== cs){
        touchStartY = null;
        pinchStart = 0;
        return;
    }
    if(event.touches.length == 1){
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
        touchStartT = Date.now();
        pinchStart = 0;
    }
    else if(event.touches.length == 2){
        touchStartY = null;
        pinchStart = pinchNow = pinchDistance(event.touches);
    }
}, { passive: true });
window.addEventListener('touchmove', (event) => {
    if(pinchStart > 0 && event.touches.length == 2){
        pinchNow = pinchDistance(event.touches);
    }
}, { passive: true });
window.addEventListener('touchend', (event) => {
    lastTouchT = Date.now();
    if(pinchStart > 0){
        if(event.touches.length < 2){
            const ratio = pinchNow / pinchStart;
            if(ratio > 1.25){
                request(scaleDown);
            }
            else if(ratio < 0.8){
                request(scaleUp);
            }
            pinchStart = 0;
        }
        return;
    }
    if(touchStartY === null){
        return;
    }
    const t = event.changedTouches[0];
    const dx = t.clientX - touchStartX;
    const dy = t.clientY - touchStartY;
    const dt = Date.now() - touchStartT;
    touchStartY = null;
    //ほとんど動かさずに離した：タップ
    if(dt < 400 && Math.abs(dx) < 12 && Math.abs(dy) < 12){
        const now = Date.now();
        if(now - lastTapT < 350 && Math.hypot(t.clientX - lastTapX, t.clientY - lastTapY) < 40){
            lastTapT = 0;
            closeHelp();
            toggleFullscreen();
        }
        else{
            lastTapT = now;
            lastTapX = t.clientX;
            lastTapY = t.clientY;
            openHelp(6000);
        }
        return;
    }
    //横向きのスワイプ・ゆっくりすぎる動き・短すぎる動きは数えない
    if(dt > 1000 || Math.abs(dy) < 30 || Math.abs(dy) < Math.abs(dx)){
        return;
    }
    request(dy > 0 ? scaleDown : scaleUp);
}, { passive: true });
window.addEventListener('touchcancel', () => {
    touchStartY = null;
    pinchStart = 0;
}, { passive: true });

//マウス：ダブルクリックで全画面、クリックで説明をしまう（タッチのあとに来るクリックは無視）
cs.addEventListener('dblclick', () => {
    if(Date.now() - lastTouchT > 800){
        toggleFullscreen();
    }
});
cs.addEventListener('click', () => {
    if(Date.now() - lastTouchT > 800){
        closeHelp();
    }
});


//説明パネル -----------------------------------------------------------------
const helpBox = document.getElementById('help');
const helpToggle = document.getElementById('helpToggle');
const weekStartButton = document.getElementById('weekStartButton');
const fullscreenButton = document.getElementById('fullscreenButton');
const installNote = document.getElementById('installNote');
let helpTimer = 0;
let helpFirstVisit = false;
//closeAfter を渡すと、その時間（ms）で自動でしまう
function openHelp(closeAfter){
    clearTimeout(helpTimer);
    helpBox.classList.add('is-open');
    helpBox.setAttribute('aria-hidden', 'false');
    helpToggle.setAttribute('aria-expanded', 'true');
    if(closeAfter){
        helpTimer = setTimeout(closeHelp, closeAfter);
    }
}
function closeHelp(){
    clearTimeout(helpTimer);
    helpFirstVisit = false;
    helpBox.classList.remove('is-open');
    helpBox.setAttribute('aria-hidden', 'true');
    helpToggle.setAttribute('aria-expanded', 'false');
}
function toggleHelp(){
    if(helpBox.classList.contains('is-open')){
        closeHelp();
    }
    else{
        openHelp();
    }
}
helpToggle.addEventListener('click', toggleHelp);
//パネルを読んでいる・触っているあいだは自動でしまわない
helpBox.addEventListener('pointerenter', () => clearTimeout(helpTimer));
helpBox.addEventListener('focusin', () => clearTimeout(helpTimer));
//初めて開いたときだけ、少しのあいだ説明を出す
if(loadSetting('help-seen') !== '1'){
    helpFirstVisit = true;
    openHelp(8000);
    saveSetting('help-seen', '1');
}

//週の始まり（日曜・月曜）
function updateWeekStartButton(){
    weekStartButton.textContent = '週の始まり：' + (weekStart == 1 ? '月曜' : '日曜');
}
function toggleWeekStart(){
    weekStart = weekStart == 1 ? 0 : 1;
    saveSetting('week-start', weekStart == 1 ? 'mon' : 'sun');
    updateWeekStartButton();
}
weekStartButton.addEventListener('click', toggleWeekStart);
updateWeekStartButton();

//全画面と、画面を消さない（置き時計として使う）
function isFullscreen(){
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
}
function toggleFullscreen(){
    const root = document.documentElement;
    if(isFullscreen()){
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        if(exit){
            Promise.resolve(exit.call(document)).catch(() => {});
        }
    }
    else{
        const enter = root.requestFullscreen || root.webkitRequestFullscreen;
        if(enter){
            Promise.resolve(enter.call(root)).catch(() => {});
        }
    }
}
const canFullscreen = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
const standaloneQuery = window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)');
function isInstalled(){
    return standaloneQuery.matches || navigator.standalone === true;
}
function updateFullscreenButton(){
    fullscreenButton.hidden = !canFullscreen;
    fullscreenButton.textContent = isFullscreen() ? '全画面をやめる' : '全画面にする';
}
fullscreenButton.addEventListener('click', toggleFullscreen);
updateFullscreenButton();
//全画面にできない iPhone では、ホーム画面に追加する方法を案内する
const isIOS = /iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1 && !canFullscreen);
installNote.hidden = !(isIOS && !isInstalled());

//全画面のとき・ホーム画面から開いたときは、画面が暗くならないようにする
let wakeLock = null;
let wakeLockBusy = false;
async function updateWakeLock(){
    const want = (isFullscreen() || isInstalled()) && document.visibilityState === 'visible';
    if(wakeLockBusy || !('wakeLock' in navigator)){
        return;
    }
    wakeLockBusy = true;
    try{
        if(want && !wakeLock){
            wakeLock = await navigator.wakeLock.request('screen');
            wakeLock.addEventListener('release', () => { wakeLock = null; });
        }
        else if(!want && wakeLock){
            await wakeLock.release();
            wakeLock = null;
        }
    }
    catch(e){
        //電池が少ないときなどは断られることがある。そのときは普通の時計として動く
    }
    wakeLockBusy = false;
}
function onFullscreenChange(){
    updateFullscreenButton();
    updateWakeLock();
}
document.addEventListener('fullscreenchange', onFullscreenChange);
document.addEventListener('webkitfullscreenchange', onFullscreenChange);
document.addEventListener('visibilitychange', updateWakeLock);
standaloneQuery.addEventListener?.('change', updateWakeLock);
updateWakeLock();

//URL の #minute 〜 #millennium で単位を指定できるようにする（再読み込み・共有しても同じ表示で開く）
window.addEventListener('hashchange', () => {
    const unit = unitFromHash();
    if(unit >= 0){
        request(() => setUnit(unit));
    }
});

//ホーム画面に追加したとき、つながらない場所でも開けるようにする
if('serviceWorker' in navigator && location.protocol.startsWith('http')){
    navigator.serviceWorker.register('sw.js').catch(() => {});
}

drawLoop();
