import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive, RouterModule } from '@angular/router';
import { SidebarProfesseurComponent } from '../sidebar-professeur/sidebar-professeur.component';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-saisir-notes',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive, RouterModule, SidebarProfesseurComponent],
  templateUrl: './saisir-notes.component.html',
  styleUrl: './saisir-notes.component.css'
})
export class SaisirNotesComponent implements OnInit {

  professeur: any = null;
  matieres: any[] = [];
  etudiants: any[] = [];
  classeSelectionnee: string = '';
  matiereSelectionnee: string = '';
  typeNote: string = '';
  semestreSelectionne: string = 'S1';
  notes: { [etudiantId: string]: number } = {};
  notesExistantes: { [etudiantId: string]: any } = {};

  pourcentages = { DS1: 25, DS2: 25, Examen: 40, TP: 10 };

  constructor(private api: ApiService) {}

  ngOnInit() {
    const data = localStorage.getItem('utilisateur');
    if (data) {
      this.professeur = JSON.parse(data);
      this.chargerMatieres();
    }
  }

  chargerMatieres() {
    this.api.getMatieres().subscribe({
      next: (data: any) => {
        this.matieres = [];
        data.forEach((mat: any) => {
          mat.classes?.forEach((entry: any) => {
            const profId = entry.profId?._id || entry.profId;
            const dansAutorises = mat.profsAutorises?.some(
              (p: any) => (p._id || p) === this.professeur._id
            );
            const estProfAssigne = profId === this.professeur._id;

            if (estProfAssigne || dansAutorises) {
              this.matieres.push({ ...mat, classeActive: entry.classe });
            }
          });
        });
      },
      error: (err: any) => console.log(err)
    });
  }

  onMatiereChange() {
    const mat = this.matieres.find((m: any) => m._id === this.matiereSelectionnee);
    if (mat) {
      this.classeSelectionnee = mat.classeActive?._id || mat.classeActive || '';
      this.notes = {};
      this.notesExistantes = {};
      this.typeNote = '';
      if (this.classeSelectionnee) {
        this.chargerEtudiants();
      }
    }
  }

  chargerEtudiants() {
    this.api.getEtudiants().subscribe({
      next: (data: any) => {
        this.etudiants = data.filter(
          (e: any) => (e.classe?._id || e.classe) === this.classeSelectionnee
        );
        this.notes = {};
        this.notesExistantes = {};
        this.etudiants.forEach((e: any) => this.notes[e._id] = 0);
      },
      error: (err: any) => console.log(err)
    });
  }

  onTypeChange() {
    this.notes = {};
    this.notesExistantes = {};
    this.etudiants.forEach((e: any) => this.notes[e._id] = 0);

    if (this.matiereSelectionnee && this.typeNote && this.semestreSelectionne) {
      this.api.getNotesByMatiere(this.matiereSelectionnee).subscribe({
        next: (notesData: any) => {
          notesData.forEach((n: any) => {
            const etudiantId = n.etudiant?._id || n.etudiant;
            if (n.type === this.typeNote && n.semestre === this.semestreSelectionne) {
              this.notes[etudiantId] = n.note;
              this.notesExistantes[etudiantId] = n;
            }
          });
        }
      });
    }
  }

  onSemestreChange() {
    this.notes = {};
    this.notesExistantes = {};
    this.etudiants.forEach((e: any) => this.notes[e._id] = 0);
    this.typeNote = '';
  }

  getTotalPourcentage(): number {
    return Object.values(this.pourcentages).reduce((a, b) => a + b, 0);
  }

  verifierNote(etudiantId: string) {
    const note = this.notes[etudiantId];
    if (note > 20) this.notes[etudiantId] = 0;
    if (note < 0) this.notes[etudiantId] = 0;
  }

  enregistrerNote(etudiantId: string) {
    if (!this.matiereSelectionnee || !this.typeNote || !this.semestreSelectionne) return;
    const note = this.notes[etudiantId];
    if (note === undefined || note < 0 || note > 20) return;

    const data = {
      etudiant: etudiantId,
      matiere: this.matiereSelectionnee,
      note: note,
      type: this.typeNote,
      semestre: this.semestreSelectionne,
      saisirPar: this.professeur._id
    };
    this.api.addNote(data).subscribe({
      next: (res: any) => {
        this.notesExistantes[etudiantId] = res;
        this.notesExistantes = { ...this.notesExistantes }; // ✅ forcer détection changement
      },
      error: (err: any) => console.log(err)
    });
  }

  enregistrerTout() {
    if (!this.matiereSelectionnee || !this.typeNote || !this.semestreSelectionne) return;

    this.etudiants.forEach((etu: any) => {
      const data = {
        etudiant: etu._id,
        matiere: this.matiereSelectionnee,
        note: this.notes[etu._id] || 0,
        type: this.typeNote,
        semestre: this.semestreSelectionne,
        saisirPar: this.professeur._id
      };
      this.api.addNote(data).subscribe({
        next: (res: any) => {
          this.notesExistantes[etu._id] = res;
          this.notesExistantes = { ...this.notesExistantes }; // ✅ forcer détection changement
        },
        error: (err: any) => console.log(err)
      });
    });
  }

  supprimerNote(etudiantId: string) {
    const noteExistante = this.notesExistantes[etudiantId];
    if (!noteExistante) return;

    this.api.deleteNote(noteExistante._id).subscribe({
      next: () => {
        // ✅ Réinitialiser localement
        this.notes[etudiantId] = 0;
        delete this.notesExistantes[etudiantId];
        // ✅ Forcer la mise à jour de l'affichage Angular
        this.notes = { ...this.notes };
        this.notesExistantes = { ...this.notesExistantes };
        // ✅ Recharger depuis le backend pour être sûr
        this.onTypeChange();
      },
      error: (err: any) => console.log(err)
    });
  }

  confirmSupprimerNote: string | null = null;

demanderSupprimerNote(etudiantId: string) {
  this.confirmSupprimerNote = etudiantId;
}

confirmerSupprimerNote() {
  if (!this.confirmSupprimerNote) return;
  const etudiantId = this.confirmSupprimerNote;
  const noteExistante = this.notesExistantes[etudiantId];
  if (!noteExistante) return;

  this.api.deleteNote(noteExistante._id).subscribe({
    next: () => {
      this.notes[etudiantId] = 0;
      delete this.notesExistantes[etudiantId];
      this.notes = { ...this.notes };
      this.notesExistantes = { ...this.notesExistantes };
      this.confirmSupprimerNote = null;
      this.onTypeChange();
    },
    error: (err: any) => {
      console.log(err);
      this.confirmSupprimerNote = null;
    }
  });
}

annulerSupprimerNote() {
  this.confirmSupprimerNote = null;
}
}