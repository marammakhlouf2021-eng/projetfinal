import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterModule } from '@angular/router';
import { SidebarEtudiantComponent } from '../sidebar-etudiant/sidebar-etudiant.component';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-mes-notes',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterModule, SidebarEtudiantComponent],
  templateUrl: './mes-notes.component.html',
  styleUrl: './mes-notes.component.css'
})
export class MesNotesComponent implements OnInit {

  etudiant: any = null;
  notes: any[] = [];
  types = ['DS1', 'DS2', 'Examen', 'TP'];
  semestreActif: 'S1' | 'S2' = 'S1';
  semestreCloture: { S1: boolean, S2: boolean } = { S1: false, S2: false };

  constructor(private api: ApiService) {}

  ngOnInit() {
    const data = localStorage.getItem('utilisateur');
    if (data) {
      this.etudiant = JSON.parse(data);
      // ✅ Recharge toujours depuis le backend à chaque visite
      this.chargerNotes();
      this.verifierSemestres();
    }
  }

  chargerNotes() {
    this.api.getNotesByEtudiant(this.etudiant._id).subscribe({
      next: (data: any) => {
        // ✅ Filtrer les notes nulles ou supprimées
        this.notes = data.filter((n: any) => n.note !== null && n.note !== undefined);
      },
      error: (err: any) => console.log(err)
    });
  }

  verifierSemestres() {
    const classeId = this.etudiant.classe?._id || this.etudiant.classe;
    if (!classeId) return;

    this.api.getStatutSemestre(classeId, 'S1').subscribe({
      next: (data: any) => this.semestreCloture.S1 = data.cloture,
      error: (err: any) => console.log(err)
    });
    this.api.getStatutSemestre(classeId, 'S2').subscribe({
      next: (data: any) => this.semestreCloture.S2 = data.cloture,
      error: (err: any) => console.log(err)
    });
  }

  getMatieres(): any[] {
    const map: any = {};
    this.notes
      .filter(n => n.semestre === this.semestreActif)
      .forEach(n => {
        const id = n.matiere?._id || n.matiere;
        if (!map[id]) map[id] = n.matiere;
      });
    return Object.values(map);
  }

  getNoteParType(matiereId: string, type: string) {
    const note = this.notes.find(
      n => (n.matiere?._id || n.matiere) === matiereId
        && n.type === type
        && n.semestre === this.semestreActif
    );
    return note ? note.note : '—';
  }

  getPourcentages(matiereId: string): any {
    const note = this.notes.find(
      n => (n.matiere?._id || n.matiere) === matiereId
        && n.semestre === this.semestreActif
    );
    return note?.matiere?.pourcentages || { DS1: 25, DS2: 25, Examen: 40, TP: 10 };
  }

  getMoyenne(matiereId: string): string {
    if (!this.semestreCloture[this.semestreActif]) {
      return 'En cours...';
    }

    // ✅ Filtrer uniquement les notes valides (non nulles)
    const notesMatiere = this.notes.filter(
      n => (n.matiere?._id || n.matiere) === matiereId
        && n.semestre === this.semestreActif
        && n.note !== null
        && n.note !== undefined
    );

    if (!notesMatiere.length) return '—';

    const typesRequis = ['DS1', 'DS2', 'Examen', 'TP'];
    const tousNotesSaisies = typesRequis.every(type =>
      notesMatiere.some(n => n.type === type)
    );
    if (!tousNotesSaisies) return 'Incomplet';

    const pourcentages = this.getPourcentages(matiereId);
    let total = 0;
    let totalPct = 0;

    notesMatiere.forEach((n: any) => {
      const pct = pourcentages[n.type] || 0;
      total += n.note * (pct / 100);
      totalPct += pct;
    });

    if (totalPct === 0) return '—';
    return (total / (totalPct / 100)).toFixed(2);
  }

  getMoyenneGenerale(): string {
    if (!this.semestreCloture[this.semestreActif]) {
      return 'En attente de clôture';
    }

    const matieres = this.getMatieres();
    if (!matieres.length) return '—';

    const moyennes = matieres.map(m => {
      const moy = this.getMoyenne(m._id || m);
      const coeff = m.coefficient || 1;
      return { valeur: moy, coeff };
    });

    const toutesCompletes = moyennes.every(
      m => m.valeur !== '—'
        && m.valeur !== 'Incomplet'
        && m.valeur !== 'En cours...'
    );
    if (!toutesCompletes) return 'Notes incomplètes';

    let sommePonderee = 0;
    let sommeCoeffs = 0;
    moyennes.forEach(m => {
      sommePonderee += parseFloat(m.valeur) * m.coeff;
      sommeCoeffs += m.coeff;
    });

    if (sommeCoeffs === 0) return '—';
    return (sommePonderee / sommeCoeffs).toFixed(2);
  }
}