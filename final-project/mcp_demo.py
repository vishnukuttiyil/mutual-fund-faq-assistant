"""Human-in-the-loop MCP client. Run python mcp_demo.py; no writes before approval."""
import json, pathlib, subprocess, sys
ROOT=pathlib.Path(__file__).parent
process=subprocess.Popen([sys.executable,str(ROOT/"mcp_server.py")],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
seq=0
def rpc(method,params=None):
 global seq
 seq+=1
 process.stdin.write(json.dumps({"jsonrpc":"2.0","id":seq,"method":method,"params":params or {}})+"\n");process.stdin.flush()
 return json.loads(process.stdout.readline())["result"]
def tool(name,arguments):
 result=rpc("tools/call",{"name":name,"arguments":arguments})
 if result.get("isError"):raise RuntimeError(result["content"][0]["text"])
 return json.loads(result["content"][0]["text"])
try:
 print(rpc("initialize",{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"groww-cli","version":"1"}}))
 process.stdin.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n');process.stdin.flush()
 print("Available tools:",[x["name"] for x in rpc("tools/list")["tools"]])
 payload=json.loads((ROOT/"evidence/notes_entry_preview.json").read_text())
 print(json.dumps(payload,ensure_ascii=False,indent=2))
 prepared=tool("prepare_handoff",{"payload":payload})
 if input("Review proposed Notes and unsent draft. Type APPROVE to write locally: ").strip()!="APPROVE":
  print("Rejected: no tool writes.")
 else:
  approved=tool("approve_handoff",{"challenge":prepared["challenge"],"confirmation":"APPROVE"})
  for name in ("notes_append","email_create_draft"):
   print(tool(name,{"approval_token":approved["approval_token"]}))
finally:
 process.stdin.close();process.wait()
