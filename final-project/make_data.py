import csv,json
from pathlib import Path
urls = {
'play':'https://play.google.com/store/apps/details?id=com.nextbillion.groww&reviewId=c2a66a20-8617-4655-b922-c85c6556ba51',
'trust':'https://www.trustpilot.com/review/groww.in',
'reddit1':'https://www.reddit.com/r/IndianStockMarket/comments/1xofier/intraday_pe_inta_brokerage/',
'reddit2':'https://www.reddit.com/r/IndianStockMarket/comments/1yicpmd/indian_stock_market/',
'pricing':'https://groww.in/pricing',
'help':'https://groww.in/help/stocks%2C-f%26o-%26-ipo/searchable/how-much-is-the-brokerage'
}
data=[
('R01','2026-12-14','Google Play','Rishav Das','Questions paying brokerage for every intraday order; expects buy and sell to be charged together, not separately.','charge only once for both buy and sell','play'),
('R02','2026-11-05','Reddit','Thread author','Questions intraday brokerage charged when buying small quantities of shares.','','reddit1'),
('R03','2026-12-11','Reddit','Thread author','Asks why daily P&L changes after market close; suspects buy or sell brokerage but shows a different total.','','reddit2'),
('R04','2026-11-26','Trustpilot','Megha','Reports a US stock transfer still pending after fifteen days and limited status visibility.','It has been 15 days since money has been deducted from my bank account.','trust'),
('R05','2026-11-03','Trustpilot','Prasanjit Narzary','Reports slow US stock funding with inadequate transaction updates and slow support.','','trust'),
('R06','2026-10-29','Trustpilot','Yadwinder Singh','Reports being unable to sell on time and losing money.','','trust'),
('R07','2026-09-30','Trustpilot','Saroj Singh','Reports repeated explanations to customer support, slow responses and unresolved issues.','','trust'),
('R08','2026-12-13','Google Play','Mohhamad Danish','Requests scalping feature that shows potential stop-loss and target percentages.','','play'),
('R09','2026-12-14','Google Play','SKS SGB','Reports a stock purchase debited from balance but missing from their portfolio.','','play'),
('R10','2026-11-09','Google Play','Soubhik Molla','Reports payment failures and a long wait for withdrawals.','','play'),
('R11','2026-11-13','Google Play','Devendra Chouhan','Requests independent call and put strike prices in the scalper feature.','','play'),
('R12','2026-11-20','Google Play','Irfanullah Khan','Requests more flexibility for F&O lot purchase limits while praising the app.','the F&O lot purchase limit is a major drawback','play')
]
fields=['id','date','platform','author','review_text','verbatim_excerpt','source_url']
rows=[dict(zip(fields,[*r[:-1],urls[r[-1]]])) for r in data]
with open('dist/reviews.csv','w',newline='') as f:
 w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows(rows)
Path('dist/data.js').write_text('const SAMPLE='+json.dumps(rows,ensure_ascii=False)+';\nconst SOURCES='+json.dumps(urls)+';')
Path('dist/sources.md').write_text('# Sources\nChecked: 18 December 2026\n\n'+'\n'.join(f'- {k}: {v}' for k,v in urls.items())+'\n\nThe Google Play source was retrieved through indexed snapshots; highlighted reviews may rotate. Reddit comments are public feedback, not verified app-store reviews. Review_text is a concise paraphrase; verbatim_excerpt contains three exact short quotations. Sampling window: 25 September to 18 December (12 weeks).')
