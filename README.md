<!-- shibagaki16:header -->
<img src="favicon.svg" width="48" height="48" alt="">

# 直線時計 - Linear Clock

[`shibagaki16.jp/works/直線時計---Linear-Clock/`](https://shibagaki16.jp/works/%E7%9B%B4%E7%B7%9A%E6%99%82%E8%A8%88---Linear-Clock/)
<!-- /shibagaki16:header -->

<p>時計を直線にしました。<br>
<b>『直線時計［ChokuSen Clock］』</b>は時刻としての「今」の居場所を可視化するWebアプリです。<br>
単位時間の上での現在を、数直線上の位置で表します。
</p>

<p>アプリ：<a href="https://shibagaki16.github.io/linear-clock/">https://shibagaki16.github.io/linear-clock/</a></p>

<p><h2>＜操作方法＞</h2>
方向キー上（↑）：単位時間を大きく<br>
方向キー下（↓）：単位時間を小さく<br>
数字キー：単位時間の変更<br>
１：１分<br>
２：１時間<br>
３：１日<br>
４：１週間<br>
５：１ヶ月<br>
６：１年<br>
７：１十年紀（xx年代）<br>
８：１百年紀（世紀）<br>
９：１千年紀<br>
（テンキーの数字も使えます）<br>
<br>
マウスホイール・トラックパッド：下へスクロールすると単位時間を大きく、上へスクロールすると小さく（ひと続きのスクロールでは1段だけ動きます）<br>
トラックパッドのピンチ：広げると単位時間を小さく、つまむと大きく<br>
<br>
スマホ・タブレット<br>
上へスワイプ：単位時間を大きく<br>
下へスワイプ：単位時間を小さく<br>
ピンチアウト（2本指で広げる）：単位時間を小さく<br>
ピンチイン（2本指でつまむ）：単位時間を大きく<br>
タップ：操作の説明を出す<br>
ダブルタップ：全画面<br>
<br>
そのほか<br>
F・ダブルクリック：全画面（全画面のあいだは画面が暗くならない）<br>
W：週の始まりを日曜・月曜で切り替え（覚えておきます）<br>
?・H：操作の説明を出す・しまう（右上の「?」でも出せます）
</p>

<p><h2>＜URL で単位時間を指定する＞</h2>
URL の最後に # と単位の名前を付けると、その単位時間で開きます。単位を変えると URL も変わるので、そのままブックマーク・共有できます。<br>
#minute・#hour・#day・#week・#month・#year・#decade・#century・#millennium（#1〜#9 でも可）<br>
例：<a href="https://shibagaki16.github.io/linear-clock/#year">https://shibagaki16.github.io/linear-clock/#year</a>
</p>

<p><h2>＜置き時計として使う＞</h2>
スマホ・タブレットでは、ブラウザのメニューの「ホーム画面に追加」（iPhone は共有メニューから）で、全画面のアプリとして開けます。ホーム画面から開いたとき・全画面のときは、画面が暗くならないようにします（対応しているブラウザのみ）。一度開けば、ネットにつながらない場所でも開けます。
</p>

<p><h2>＜トラックパッドの動きを確かめる＞</h2>
URL に <code>?debug</code> を付けて開くと（例：<code>…/linear-clock/?debug</code>）、届いたホイールのイベントと、それをどう判定したか（新しい操作・慣性なので無視・単位を変えた）を左上に表示します。表示をクリックすると、記録をまとめてコピーできます。
</p>
