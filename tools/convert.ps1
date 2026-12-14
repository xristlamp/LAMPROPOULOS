# Μετατρέπει τις παρουσιάσεις (.pptx) σε PDF μέσα στον φάκελο files\ του site.
# Χρήση: powershell -ExecutionPolicy Bypass -File tools\convert.ps1
# Για νέο μάθημα: πρόσθεσε μια γραμμή στη λίστα $map και ξανατρέξε το script.

$desk = [Environment]::GetFolderPath('Desktop')
$site = Split-Path -Parent $PSScriptRoot

$map = @(
  @("ΣΑΕΚ ΜΑΡΚΟΠΟΥΛΟΥ\ΣΛΣ_Εργαστήριο01_Τι_είναι_το_ΛΣ.pptx",            "markopoulo\sls-01-theoria"),
  @("ΣΑΕΚ ΜΑΡΚΟΠΟΥΛΟΥ\ΣΛΣ_Εργαστήριο01_ΠΡΑΚΤΙΚΟ.pptx",                  "markopoulo\sls-01-praktiko"),
  @("ΣΑΕΚ ΜΑΡΚΟΠΟΥΛΟΥ\ΣΛΣ_Εργαστήριο02_Κατηγορίες_ΛΣ_και_Διεργασίες.pptx", "markopoulo\sls-02-theoria"),
  @("ΣΑΕΚ ΜΑΡΚΟΠΟΥΛΟΥ\ΣΛΣ_Εργαστήριο02_ΠΡΑΚΤΙΚΟ.pptx",                  "markopoulo\sls-02-praktiko"),
  @("ΣΑΕΚ ΜΑΡΚΟΠΟΥΛΟΥ\ΣΛΣ_Εργαστήριο03_Χρονοδρομολόγηση_FCFS_SJF.pptx", "markopoulo\sls-03-fcfs-sjf"),
  @("ΣΑΕΚ ΜΑΡΚΟΠΟΥΛΟΥ\ΣΛΣ_Εργαστήριο04_Χρονοδρομολόγηση_SRTF_RR_Priority.pptx", "markopoulo\sls-04-rr-srtf-priority"),
  @("ΣΑΕΚ ΜΑΡΚΟΠΟΥΛΟΥ\ΣΛΣ_Εργαστήριο05_MS-DOS_και_Γραμμή_εντολών.pptx",     "markopoulo\sls-05-cmd"),
  @("ΣΑΕΚ ΜΑΡΚΟΠΟΥΛΟΥ\ΣΛΣ_Εργαστήριο06_Windows_γραφικό_περιβάλλον.pptx",   "markopoulo\sls-06-windows-gui"),
  @("ΣΑΕΚ ΜΑΡΚΟΠΟΥΛΟΥ\ΣΛΣ_Εργαστήριο07_Βλάβες_και_συντήρηση_Windows.pptx", "markopoulo\sls-07-vlaves"),
  @("ΣΑΕΚ ΜΑΡΚΟΠΟΥΛΟΥ\ΣΛΣ_Εργαστήριο08_VirtualBox_και_Ubuntu.pptx",        "markopoulo\sls-08-virtualbox-ubuntu"),
  @("ΣΑΕΚ ΜΑΡΚΟΠΟΥΛΟΥ\ΣΛΣ_Εργαστήριο09_Ubuntu_GNOME.pptx",                 "markopoulo\sls-09-ubuntu-gnome"),
  @("ΣΑΕΚ ΜΑΡΚΟΠΟΥΛΟΥ\ΣΛΣ_Εργαστήριο10_Δικαιώματα_χρήστες_πακέτα.pptx",     "markopoulo\sls-10-dikaiomata-apt"),
  @("ΣΑΕΚ ΜΑΡΚΟΠΟΥΛΟΥ\ΣΛΣ_Εργαστήριο11_Εικονικοποίηση_σε_βάθος.pptx",     "markopoulo\sls-11-eikonikopoiisi"),
  @("ΣΑΕΚ_GLYFADA\Μάθημα01_Γνωριμία_με_την_Python_v2.pptx",              "glyfada\python-01-gnorimia"),
  @("ΣΑΕΚ_GLYFADA\Μάθημα02_if_while_for.pptx",                           "glyfada\python-02-if-while-for"),
  @("ΣΑΕΚ_GLYFADA\Μάθημα03_Λίστες_και_πλειάδες_v2.pptx",                 "glyfada\python-03-listes"),
  @("ΣΑΕΚ_GLYFADA\Μάθημα04_Σύνολα_και_λεξικά_v2.pptx",                 "glyfada\python-04-syn-lex"),
  @("ΣΑΕΚ_GLYFADA\Μάθημα05_Αρχεία_και_εξαιρέσεις_v2.pptx",                "glyfada\python-05-arxeia"),
  @("ΣΑΕΚ_GLYFADA\Μάθημα06_Συναρτήσεις.pptx",                          "glyfada\python-06-synartiseis"),
  @("ΣΑΕΚ_GLYFADA\Μάθημα07_Αναδρομή_και_βιβλιοθήκες.pptx",              "glyfada\python-07-anadromi"),
  @("ΣΑΕΚ_GLYFADA\Μάθημα08_Συμβολοσειρές.pptx",                       "glyfada\python-08-symvoloseires"),
  @("ΣΑΕΚ_GLYFADA\Μάθημα09_Κλάσεις_και_αντικείμενα.pptx",              "glyfada\python-09-klaseis"),
  @("ΣΑΕΚ_GLYFADA\Μάθημα10_Ενθυλάκωση_κληρονομικότητα.pptx",             "glyfada\python-10-klironomikotita"),
  @("ΣΑΕΚ_GLYFADA\Μάθημα11_Pygame_I.pptx",                              "glyfada\python-11-pygame"),
  @("ΣΑΕΚ_GLYFADA\GameJam_Η_νυχτερινή_πτήση.pptx",                     "glyfada\python-jam-nychterini-ptisi"),
  @("ΣΑΕΚ_GLYFADA\Μάθημα12_Pygame_II.pptx",                             "glyfada\python-12-pygame")
)

$pp = New-Object -ComObject PowerPoint.Application
foreach ($m in $map) {
  $src = Join-Path $desk $m[0]
  $out = Join-Path $site ("files\" + $m[1])
  New-Item -ItemType Directory -Force (Split-Path $out) | Out-Null
  Copy-Item $src "$out.pptx" -Force
  $p = $pp.Presentations.Open($src, $true, $false, $false)   # ReadOnly, χωρίς παράθυρο
  $p.SaveAs("$out.pdf", 32)                                   # 32 = ppSaveAsPDF
  $p.Close()
  Write-Output ("OK  " + $m[1])
}
$pp.Quit()
