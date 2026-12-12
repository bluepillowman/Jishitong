package cn.jishitong.study;
import android.app.*;
import android.content.*;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import android.widget.*;
import android.view.*;
import java.io.*;
import java.util.*;
import org.json.*;
public class Home extends Activity {
 WebView home,web;
 LinearLayout box,bar;
 TextView host;
 ValueCallback<Uri[]> pending;
 String script;
 boolean allowed(Uri u){
   String h=u.getHost();
   return h!=null && u.getUserInfo()==null && (
    ("https".equals(u.getScheme())&&(h.equals("tongji.edu.cn")||h.endsWith(".tongji.edu.cn"))&&(u.getPort()==-1||u.getPort()==443))||
    ("http".equals(u.getScheme())&&h.equals("192.0.2.1")&&(u.getPort()==-1||u.getPort()==80||u.getPort()==2080)));
 }
 void message(String s){Toast.makeText(this,s,Toast.LENGTH_LONG).show();}
 WebView view(){
  WebView w=new WebView(this);
  WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);
  s.setBuiltInZoomControls(true);s.setDisplayZoomControls(false);
  w.setWebChromeClient(new WebChromeClient(){
   public boolean onShowFileChooser(WebView w,ValueCallback<Uri[]> cb,FileChooserParams params){
    if(pending!=null)return false;
    pending=cb;
    Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
    i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE,params.getMode()==FileChooserParams.MODE_OPEN_MULTIPLE);
    try{startActivityForResult(i,1);}catch(Exception e){pending=null;return false;}return true;
   }
  });
  box.addView(w,new LinearLayout.LayoutParams(-1,0,1));return w;
 }
 protected void onActivityResult(int code,int result,Intent data){
  super.onActivityResult(code,result,data);
  if(pending==null)return;
  ArrayList<Uri> files=new ArrayList<>();
  if(result==RESULT_OK&&data!=null){
   ClipData clip=data.getClipData();
   if(clip!=null){for(int i=0;i<clip.getItemCount();i++)files.add(clip.getItemAt(i).getUri());}
   else if(data.getData()!=null)files.add(data.getData());
  }
  pending.onReceiveValue(files.isEmpty()?null:files.toArray(new Uri[0]));pending=null;
 }
 void button(String title,View.OnClickListener fn){Button b=new Button(this);b.setText(title);b.setMinWidth(0);b.setMinimumWidth(0);b.setTextSize(13);b.setPadding(0,0,0,0);b.setOnClickListener(fn);bar.addView(b,new LinearLayout.LayoutParams(0,-2,1));}
 public void onCreate(Bundle state){
  super.onCreate(state);
  getWindow().setStatusBarColor(0xff083da6);
  box=new LinearLayout(this);box.setOrientation(1);setContentView(box);
  bar=new LinearLayout(this);bar.setVisibility(8);box.addView(bar);
  button("首页",v->backHome());button("后退",v->onBackPressed());button("工作台",v->web.evaluateJavascript("window.jstFlow?.()",null));button("完整页",v->web.evaluateJavascript("window.jstRaw?.()",null));button("保存",v->capture());
  host=new TextView(this);host.setVisibility(8);host.setPadding(20,4,20,8);box.addView(host);
  try{script="(()=>{"+asset("extract")+";\n"+asset("portal")+";\n"+asset("flow-model")+";\n"+asset("flow")+"\n})()";}catch(Exception ex){message("无法加载工作台");}
  home=view();home.setWebViewClient(new WebViewClient(){public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;}});
  home.addJavascriptInterface(new Object(){@JavascriptInterface public void custom(String url,int id){runOnUiThread(()->{Uri u=Uri.parse(url);if((id>=7||id==-1&&"github.com".equals(u.getHost()))&&"https".equals(u.getScheme())&&u.getHost()!=null&&u.getUserInfo()==null&&url.indexOf(92)<0)browse(url,id);});}@JavascriptInterface public void student(){runOnUiThread(()->fillProfile());}@JavascriptInterface public void open(String url){runOnUiThread(()->{if(allowed(Uri.parse(url)))browse(url);});}},"JST");
  home.loadUrl("file:///android_asset/index.html");
 }
 String asset(String name)throws Exception {try(Scanner s=new Scanner(getAssets().open(name+".js"),"UTF-8")){return s.useDelimiter("\\A").next();}}
 final Map<String,WebView> views=new HashMap<>();
 final Map<WebView,Integer> slots=new HashMap<>();
 void browse(String url){browse(url,0);}
 void browse(String url,int custom){
  home.setVisibility(8);bar.setVisibility(0);host.setVisibility(0);
  String authority=Uri.parse(url).getAuthority();String key=(custom==0?"":custom+"|")+authority;web=views.get(key);
  if(web!=null){web.setVisibility(0);Uri here=Uri.parse(web.getUrl());host.setText(here.getScheme()+"://"+here.getAuthority());if(!url.equals(web.getTag())&&!url.equals(web.getUrl())){WebView dest=web;guard(()->{dest.setTag(url);dest.loadUrl(url);});}return;}
  web=view();views.put(key,web);slots.put(web,custom);web.setTag(url);web.getSettings().setUseWideViewPort(true);web.getSettings().setLoadWithOverviewMode(true);
  web.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){
    if(custom==0?allowed(r.getUrl()):"https".equals(r.getUrl().getScheme())&&authority.equals(r.getUrl().getAuthority()))return false;
    if(r.isForMainFrame())message("该地址不在应用支持范围内");return true;
   }
   public void onPageStarted(WebView w,String url,android.graphics.Bitmap icon){
    Uri u=Uri.parse(url);if(w==web)host.setText(u.getScheme()+"://"+u.getAuthority());
   }
   public void onPageFinished(WebView w,String url){
    if(custom==0&&allowed(Uri.parse(url))&&script!=null)w.evaluateJavascript(script,null);
    if(custom>=7&&authority.equals(Uri.parse(url).getAuthority())&&"https".equals(Uri.parse(url).getScheme()))w.evaluateJavascript("(()=>{const customSlot="+custom+";"+script+"\n})()",null);
   }
  });
  web.loadUrl(url);
 }
 void capture(){
  new AlertDialog.Builder(this).setMessage("将当前页列表和表格文字保存在本机？可能包含个人信息。").setNegativeButton("取消",null).setPositiveButton("保存",(a,b)->{
  web.evaluateJavascript("window.jstRead?.()",raw->{
   try{
    JSONObject j=new JSONObject(raw);int p=j.getInt("p");JSONArray list=j.getJSONArray("rows");
    if(web==null||p<0||(slots.getOrDefault(web,0)==0?p>5:p!=slots.get(web))||list.length()==0||list.length()>150||raw.length()>200000)throw new Exception();
    JSONObject out=new JSONObject().put("p",p).put("at",System.currentTimeMillis()).put("rows",list);
    for(String k:new String[]{"links","dates","names"})if(j.optJSONArray(k)!=null)out.put(k,j.getJSONArray(k));out.put("section",j.optString("section")); home.evaluateJavascript("window.receive(JSON.parse("+JSONObject.quote(out.toString())+"))",null);
    message("已保存到首页的信息栏");
   }catch(Exception e){message("该页面暂不支持摘录");}
  });}).show();
 }
 final android.os.Handler timer=new android.os.Handler(android.os.Looper.getMainLooper());
 final Runnable scan=new Runnable(){public void run(){for(WebView page:views.values())scanNews(page);timer.postDelayed(this,12000);}};
 protected void onResume(){super.onResume();timer.postDelayed(scan,2000);}
 protected void onPause(){timer.removeCallbacks(scan);super.onPause();}
 void scanNews(WebView w){
  if(w==null||w.getUrl()==null)return;
  Uri uri=Uri.parse(w.getUrl());
  int slot=slots.getOrDefault(w,0);if(slot<0||slot==0&&!allowed(uri))return;
  int p=slot>=7?slot:Arrays.asList("1.tongji.edu.cn","canvas.tongji.edu.cn","192.0.2.1","mips246.tongji.edu.cn","oj.tongji.edu.cn","192.0.2.1:2080").indexOf(uri.getAuthority());
  if(p<1)return;
  w.evaluateJavascript("window.jstFresh?.()",raw->{
   try{
    if(raw==null||raw.length()>200000||isDestroyed())return;
    JSONArray records=new JSONArray(raw);
    if(records.length()>0&&records.length()<=200)home.evaluateJavascript("window.reportNew("+p+",JSON.parse("+JSONObject.quote(records.toString())+"))",null);
   }catch(JSONException ignored){}
  });
 }
 void fillProfile(){
  WebView w=views.get("192.0.2.1");
  if(w==null||w.getUrl()==null||!w.getUrl().startsWith("http://192.0.2.1/")){home.evaluateJavascript("window.fillStudent(null)",null);return;}
  w.evaluateJavascript("window.jstStudent?.()",raw->{
   try{
    JSONObject data=new JSONObject(raw);
    home.evaluateJavascript("window.fillStudent(JSON.parse("+JSONObject.quote(data.toString())+"))",null);
   }catch(Exception e){home.evaluateJavascript("window.fillStudent(null)",null);}
  });
 }


 void backHome(){
  if(web==null)return;
  scanNews(web);web.setVisibility(8);web=null;bar.setVisibility(8);host.setVisibility(8);home.setVisibility(0);
 }
 void guard(Runnable next){WebView w=web;w.evaluateJavascript("Boolean(window.jstPending?.())",s->{if(web!=w)return;if("true".equals(s))new AlertDialog.Builder(this).setMessage("切换页面可能丢失当前附件。").setNegativeButton("取消",null).setPositiveButton("继续",(a,b)->next.run()).show();else next.run();});}
 public void onBackPressed(){if(web==null)super.onBackPressed();else if(web.canGoBack())guard(()->web.goBack());else backHome();}
}


