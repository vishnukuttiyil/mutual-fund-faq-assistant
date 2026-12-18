"""Local MCP stdio server for Notes + draft-file adapters. No Gmail account access."""
import argparse, hashlib, json, pathlib, secrets, sys
from email.message import EmailMessage

SUBJECT = "Weekly Product Pulse + Customer Clarification — Groww"
REQUIRED = {"date","top_themes","weekly_pulse","identified_fee_issue","explanation_bullets","source_links","last_checked"}
TOOLS = [
 {"name":"prepare_handoff","description":"Validate a proposed handoff and return its approval challenge. No file writes.","inputSchema":{"type":"object","properties":{"payload":{"type":"object"}},"required":["payload"]}},
 {"name":"approve_handoff","description":"Record a human confirmation for a prepared payload. Call only after explicit human approval.","inputSchema":{"type":"object","properties":{"challenge":{"type":"string"},"confirmation":{"type":"string"}},"required":["challenge","confirmation"]}},
 {"name":"notes_append","description":"Append approved payload to local notes Markdown document.","inputSchema":{"type":"object","properties":{"approval_token":{"type":"string"}},"required":["approval_token"]}},
 {"name":"email_create_draft","description":"Create an unsent local .eml draft, never send.","inputSchema":{"type":"object","properties":{"approval_token":{"type":"string"}},"required":["approval_token"]}}
]
def digest(p): return hashlib.sha256(json.dumps(p,sort_keys=True,ensure_ascii=False).encode()).hexdigest()
def validate(p):
    if not REQUIRED.issubset(p): raise ValueError("Missing required payload fields")
    if len(p["weekly_pulse"].split())>250 or not 1<=len(p["explanation_bullets"])<=6: raise ValueError("Output limits exceeded")
    if len(p["source_links"])!=2 or any(not s.startswith("https://groww.in/") for s in p["source_links"]): raise ValueError("Expected two official Groww links")
    if not 1<=len(p["top_themes"])<=3: raise ValueError("Invalid theme count")
    if "brokerage" not in p["identified_fee_issue"].lower(): raise ValueError("Unsupported fee")
class Server:
    def __init__(self,target): self.target=pathlib.Path(target);self.prepared={};self.approved={}
    def call(self, name, args):
        if name=="prepare_handoff":
            p=args["payload"];validate(p);challenge=secrets.token_urlsafe(20)
            self.prepared[challenge]=p;return {"challenge":challenge,"digest":digest(p),"status":"pending"}
        if name=="approve_handoff":
            if args.get("confirmation")!="APPROVE": raise ValueError("Explicit approval required")
            p=self.prepared.pop(args["challenge"]);token=secrets.token_urlsafe(32);self.approved[token]=p
            return {"approval_token":token,"status":"approved"}
        if args.get("approval_token") not in self.approved: raise ValueError("No valid human approval")
        p=self.approved[args["approval_token"]];key=digest(p);self.target.mkdir(parents=True,exist_ok=True)
        if name=="notes_append":
            path=self.target/"notes.md";existing=path.read_text(encoding="utf-8") if path.exists() else "# Groww weekly notes\n"
            marker="<!-- "+key+" -->"
            if marker not in existing:
                path.write_text(existing+"\n\n"+marker+"\n## "+p["date"]+"\n\n"+p["weekly_pulse"]+"\n\nFee: "+p["identified_fee_issue"]+"\n"+"\n".join("- "+b for b in p["explanation_bullets"])+"\n\nSources:\n"+"\n".join(p["source_links"])+"\nLast checked: "+p["last_checked"]+"\n",encoding="utf-8")
            return {"status":"appended","path":str(path),"digest":key}
        if name=="email_create_draft":
            path=self.target/("draft-"+key[:12]+".eml")
            email=EmailMessage();email["Subject"]=SUBJECT
            email.set_content(p["weekly_pulse"]+"\n\nCUSTOMER SUPPORT SNIPPET\n"+"\n".join("- "+b for b in p["explanation_bullets"])+"\n\n"+"\n".join(p["source_links"])+"\nLast checked: "+p["last_checked"])
            if not path.exists():path.write_bytes(email.as_bytes())
            return {"status":"draft_created","path":str(path),"send":False,"digest":key}
        raise ValueError("Unknown tool")

def main():
    parser=argparse.ArgumentParser();parser.add_argument("--target",default="mcp_output");args=parser.parse_args();server=Server(args.target)
    for line in sys.stdin:
        try:
            req=json.loads(line);method=req.get("method");params=req.get("params",{})
            if "id" not in req:continue
            if method=="initialize":
                result={"protocolVersion":"2024-11-05","capabilities":{"tools":{}},"serverInfo":{"name":"groww-feedback-handoff","version":"1.0.0"}}
            elif method=="tools/list":result={"tools":TOOLS}
            elif method=="tools/call":
                try: result={"content":[{"type":"text","text":json.dumps(server.call(params["name"],params.get("arguments",{})))}],"isError":False}
                except Exception as e:result={"content":[{"type":"text","text":str(e)}],"isError":True}
            elif method=="ping":result={}
            else:result={}
            res={"jsonrpc":"2.0","id":req["id"],"result":result}
        except Exception as e:res={"jsonrpc":"2.0","id":None,"error":{"code":-32603,"message":str(e)}}
        print(json.dumps(res),flush=True)
if __name__=="__main__":main()
