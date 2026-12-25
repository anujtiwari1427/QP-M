package in.anujtiwari.qpm;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.print.PrintManager;
import android.util.Base64;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.util.Collections;

public class MainActivity extends Activity {
    private WebView web;
    private ValueCallback<Uri[]> picker;
    private File pending;
    private static final String ROOT="https://appassets.androidplatform.net/";

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        web=new WebView(this);
        setContentView(web);
        web.setOnApplyWindowInsetsListener((view,insets)->{
            view.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),
                    insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());
            return insets;
        });
        WebSettings settings=web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req){
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req){
                String url=req.getUrl().toString();
                if(url.startsWith("https://generativelanguage.googleapis.com/v1beta/"))return null;
                if(url.startsWith(ROOT)){
                    String name=url.substring(ROOT.length());
                    if(name.matches("index[.]html|styles[.]css|(app|workspace|mobile|model|icons)[.]js")){
                        try{
                            String type=name.endsWith("html")?"text/html":name.endsWith("css")?"text/css":"application/javascript";
                            WebResourceResponse result=new WebResourceResponse(type,"UTF-8",getAssets().open(name));
                            result.setResponseHeaders(Collections.singletonMap("Content-Security-Policy",
                              "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src data: blob:; connect-src blob: data: https://generativelanguage.googleapis.com; base-uri 'none'; form-action 'none'"));
                            return result;
                        }catch(IOException ignored){}
                    }
                }
                return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
            }
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams params){
                if(picker!=null)picker.onReceiveValue(null);
                picker=cb;
                try{
                    Intent open=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                    startActivityForResult(open,1);
                }catch(Exception e){picker=null;cb.onReceiveValue(null);notice("File picker unavailable");}
                return true;
            }
        });
        web.addJavascriptInterface(new Device(),"PaperDevice");
        web.loadUrl(ROOT+"index.html");
    }

    private void notice(String msg){
        runOnUiThread(()->Toast.makeText(this,msg,Toast.LENGTH_SHORT).show());
    }
    public final class Device {
        private File temp;
        @JavascriptInterface public void printPaper(){
            runOnUiThread(()->((PrintManager)getSystemService(PRINT_SERVICE))
                .print("AuraPaper",web.createPrintDocumentAdapter("AuraPaper"),null));
        }
        @JavascriptInterface public void chunk(String encoded,boolean first) throws IOException {
            if(first){
                if(temp!=null)temp.delete();
                temp=File.createTempFile("export",".tmp",getCacheDir());
            }
            if(temp==null || encoded.length()>65536 || temp.length()>25000000)throw new IOException();
            try(OutputStream stream=new FileOutputStream(temp,true)){
                stream.write(Base64.decode(encoded,Base64.DEFAULT));
            }
        }
        @JavascriptInterface public void save(String name){
            File data=temp;
            temp=null;
            if(data==null)return;
            runOnUiThread(()->{
                if(pending!=null){data.delete();return;}
                pending=data;
                String type=name.endsWith(".doc")?"application/msword":name.endsWith(".json")?"application/json":
                    name.endsWith(".csv")?"text/csv":name.endsWith(".pdf")?"application/pdf":"text/plain";
                try{
                    startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType(type).putExtra(Intent.EXTRA_TITLE,new File(name).getName()),2);
                }catch(Exception e){data.delete();pending=null;notice("Cannot open save dialog");}
            });
        }
    }
    @Override protected void onActivityResult(int code,int result,Intent intent){
        super.onActivityResult(code,result,intent);
        Uri target=result==RESULT_OK && intent!=null?intent.getData():null;
        if(target!=null && !"content".equals(target.getScheme()))target=null;
        if(code==1 && picker!=null){
            picker.onReceiveValue(target==null?null:new Uri[]{target});
            picker=null;
        }else if(code==2 && pending!=null){
            File file=pending;
            pending=null;
            if(target==null){file.delete();return;}
            Uri dest=target;
            new Thread(()->{
                try(InputStream in=new FileInputStream(file);OutputStream out=getContentResolver().openOutputStream(dest)){
                    byte[] buf=new byte[32768];
                    int n;
                    while((n=in.read(buf))!=-1)out.write(buf,0,n);
                    out.flush();
                    notice("Export saved");
                }catch(Exception e){notice("Export failed");}
                finally{file.delete();}
            }).start();
        }
    }
    @Override public void onBackPressed(){
        web.evaluateJavascript("window.dismissLayer && dismissLayer()",r->{if(!"true".equals(r))moveTaskToBack(true);});
    }
}
