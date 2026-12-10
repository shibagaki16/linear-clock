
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


drawLoop();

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
                else if((dayNow == 6 && timeUnit == 3) || (dateNow == monthLength && timeUnit == 4)){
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
    //刻み目盛り
    scaleDev = intervalArray[timeUnit];
    scaleInterval = (right_ref - left_ref) / scaleDev;
    for(let i = 1;i < scaleDev*3;i++){
        if(i != scaleDev){
            ctx.fillRect(left_ref + (scaleInterval * i),wh/2-refScale_Tick/2,tick_s,refScale_Tick/2);
        }
    }
    for(let i = 1;i < scaleDev;i++){
        ctx.fillRect(left_ref - (scaleInterval * i),wh/2-refScale_Tick/2,tick_s,refScale_Tick/2);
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
            needlePos = scaleInterval*(dayNow + (hourNow + minuteNow/60)/24)+nGap;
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
            ctx.fillRect(s+tick_l+ left_ref,wh/2-refScale_Tick/2,scaleInterval-tick_l,refScale_Tick/2);
        }
        else{
            ctx.fillRect(s+tick_s+ left_ref,wh/2-refScale_Tick/2,scaleInterval-tick_s,refScale_Tick/2);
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
            //週の始まり（日曜）の日付。月をまたいでも正しい日付になるよう Date で数える
            leftText = new Date(yearNow, monthNow, dateNow - dayNow).getDate();
            rightText = new Date(yearNow, monthNow, dateNow - dayNow + 7).getDate();
            rightText2 = new Date(yearNow, monthNow, dateNow - dayNow + 14).getDate();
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
    if (event.key === 'ArrowUp') {
        event.preventDefault();
        request(scaleUp);
    }
    else if (event.key === 'ArrowDown') {
        event.preventDefault();
        request(scaleDown);
    }
    else {
        //キーの位置で見るので、数字キーが別の文字を出すキーボード配列でも動く
        const digit = /^(?:Digit|Numpad)([1-9])$/.exec(event.code);
        if (digit) {
            const unit = Number(digit[1]) - 1;
            request(() => setUnit(unit));
        }
    }
});

//マウスホイール・トラックパッド
//奥へ回す（上へスクロール）と小さい単位、手前へ回すと大きい単位。トラックパッドのピンチも同じ向き
//慣性スクロールで何段も進まないよう、ひと続きの操作では1段だけ動かす
let wheelSum = 0;
let wheelLast = 0;
let wheelDone = false;
window.addEventListener('wheel', (event) => {
    event.preventDefault();
    const now = Date.now();
    if(now - wheelLast > 300){
        wheelSum = 0;
        wheelDone = false;
    }
    wheelLast = now;
    if(wheelDone){
        return;
    }
    wheelSum += event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
    if(Math.abs(wheelSum) >= 40){
        wheelDone = true;
        request(wheelSum > 0 ? scaleUp : scaleDown);
    }
}, { passive: false });

//タッチ操作
//上へスワイプ：大きい単位、下へスワイプ：小さい単位
//ピンチアウト（2本指で広げる）：小さい単位、ピンチイン：大きい単位
let touchStartX = null;
let touchStartY = null;
let touchStartT = 0;
let pinchStart = 0;
let pinchNow = 0;
function pinchDistance(touches){
    return Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
}
window.addEventListener('touchstart', (event) => {
    //左下のリンクなど、キャンバスの外を触ったときは何もしない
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
    //軽く触れただけ・横向きのスワイプ・ゆっくりすぎる動きは数えない
    if(dt > 1000 || Math.abs(dy) < 30 || Math.abs(dy) < Math.abs(dx)){
        return;
    }
    request(dy > 0 ? scaleDown : scaleUp);
}, { passive: true });
window.addEventListener('touchcancel', () => {
    touchStartY = null;
    pinchStart = 0;
}, { passive: true });
